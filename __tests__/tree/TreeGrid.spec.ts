import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import TreeGrid from '../../src/components/TreeGrid.vue'
import type { TreeItem } from '../../src/domain/TreeStore'

interface TestItem extends TreeItem {
  label: string
}

const createTestItems = (): TestItem[] => [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

// Получить все строки из AG Grid
const getRows = (wrapper: VueWrapper) => wrapper.findAll('.ag-row')

// Получить текст ячейки по colId
const getCellText = (row: ReturnType<VueWrapper['find']>, colId: string) => {
  const cell = row.find(`[col-id="${colId}"]`)
  return cell.exists() ? cell.text() : ''
}

describe('TreeGrid', () => {
  let wrapper: VueWrapper

  beforeEach(async () => {
    wrapper = mount(TreeGrid, {
      props: {
        items: createTestItems(),
      },
      attachTo: document.body,
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  describe('Начальный рендеринг', () => {
    it('должен отрендерить 8 строк', () => {
      expect(getRows(wrapper).length).toBe(8)
    })

    it('должен отображать корректные номера строк', async () => {
      await vi.waitUntil(() => wrapper.find('.ag-cell-value').text())
      const rows = wrapper.findAll('.ag-row')

      expect(getCellText(rows[0], 'rowNum')).toBe('1')
      expect(getCellText(rows[7], 'rowNum')).toBe('8')
    })

    it('должен отображать категорию "Группа" для элементов с детьми', async () => {
      let text = null
      await vi.waitUntil(() => {
        text = wrapper.find('.ag-row').findAll('.ag-group-value')?.[0]?.wrapperElement?.innerText
        return text
      })
      expect(text).toBe('Группа')
    })

    it('должен отображать категорию "Элемент" для элементов без детей', async () => {
      let text = null
      await vi.waitUntil(() => {
        text = wrapper.findAll('.ag-row')[3].findAll('.ag-group-value')?.[0]
          ?.wrapperElement?.innerText
        return text
      })
      expect(text).toBe('Элемент')
    })

    it('должен отображать наименование', () => {
      const rows = getRows(wrapper)
      expect(getCellText(rows[0], 'label')).toBe('Айтем 1')
    })
  })

  // TODO: есть проблемы с тестами на действия, лучше в e2e загнать
})
