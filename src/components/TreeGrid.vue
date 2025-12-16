<script setup lang="ts">
import { ref, shallowRef, nextTick } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import {
  ModuleRegistry,
  ClientSideRowModelModule,
  RowApiModule,
  themeQuartz,
  type ColDef,
  type GridApi,
  type GridReadyEvent,
  type GetRowIdParams,
  type ValueGetterParams,
  type Theme,
} from 'ag-grid-community'
import { TreeDataModule } from 'ag-grid-enterprise'
import { TreeStore, type TreeItem, type ItemId } from '../domain/TreeStore'

ModuleRegistry.registerModules([ClientSideRowModelModule, RowApiModule, TreeDataModule])

export interface LabeledTreeItem extends TreeItem {
  label: string
}

const props = defineProps<{
  items: LabeledTreeItem[]
}>()

// TreeStore instance
const store = new TreeStore(props.items)

const gridApi = shallowRef<GridApi<LabeledTreeItem> | null>(null)

const gridTheme = ref<Theme>(
  themeQuartz.withParams({
    wrapperBorder: false,
    borderColor: '#B5B8B1',
    headerRowBorder: true,
    headerColumnBorder: true,
    rowBorder: true,
    headerTextColor: '#000000',
    headerFontWeight: 700,
    spacing: 8,
    rowGroupIndentSize: 10,
  }),
)

const columnDefs = ref<ColDef<LabeledTreeItem>[]>([
  {
    colId: 'rowNum',
    headerName: '№ п/п',
    cellRenderer: (params: { node: { rowIndex: number | null } }) => {
      if (params.node?.rowIndex != null) {
        return params.node.rowIndex + 1
      }
      return ''
    },
    width: 80,
    maxWidth: 80,
    resizable: false,
    suppressSizeToFit: true,
  },
  {
    colId: 'category',
    headerName: 'Категория',
    valueGetter: (params: ValueGetterParams<LabeledTreeItem>) => {
      if (!params.data) return ''
      return store.hasChildren(params.data.id) ? 'Группа' : 'Элемент'
    },
    minWidth: 120,
    resizable: false,
    suppressSizeToFit: true,
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
  },
  {
    colId: 'label',
    headerName: 'Наименование',
    field: 'label',
    minWidth: 250,
    flex: 1,
    resizable: false,
  },
])

function getRowId(params: GetRowIdParams<LabeledTreeItem>) {
  return String(params.data.id)
}

function onGridReady(params: GridReadyEvent<LabeledTreeItem>) {
  gridApi.value = params.api
}

// Обработчик сворачивания/разворачивания для пересчёта высоты и номеров строк
async function onRowGroupOpened() {
  if (gridApi.value) {
    gridApi.value.resetRowHeights()
    await nextTick()
    gridApi.value?.redrawRows()
  }
}

// Обновление грида после изменений в store
async function refresh() {
  if (gridApi.value) {
    gridApi.value.setGridOption('rowData', store.getAll())
    await nextTick()
    gridApi.value.redrawRows()
  }
}

// Методы для работы с данными (автоматически обновляют грид)
function addItem(item: LabeledTreeItem) {
  store.addItem(item)
  refresh()
}

function removeItem(id: ItemId) {
  store.removeItem(id)
  refresh()
}

function updateItem(item: LabeledTreeItem) {
  store.updateItem(item)
  refresh()
}

// Экспорт методов для родительского компонента
defineExpose({
  store,
  addItem,
  removeItem,
  updateItem,
})
</script>

<template>
  <div class="tree-grid-container">
    <ag-grid-vue
      class="tree-grid"
      :theme="gridTheme"
      :rowData="store.getAll()"
      :columnDefs="columnDefs"
      :treeData="true"
      treeDataDisplayType="custom"
      treeDataParentIdField="parent"
      :getRowId="getRowId"
      :groupDefaultExpanded="-1"
      :animateRows="true"
      domLayout="autoHeight"
      @grid-ready="onGridReady"
      @row-group-opened="onRowGroupOpened"
    />
  </div>
</template>

<style scoped>
.tree-grid-container {
  width: 100%;
}

.tree-grid {
  width: 100%;
}

:deep([col-id='category']) {
  padding-left: 30px;
}

:deep([col-id='rowNum']) {
  font-weight: 600;
}

:deep(.ag-group-expanded) {
  position: absolute;
  left: 0;
}

:deep(.ag-group-contracted) {
  position: absolute;
  left: 0;
}

:deep(.ag-row-group) {
  font-weight: 600;
}
</style>
