<script setup lang="ts">
import TreeGrid, { type LabeledTreeItem } from './components/TreeGrid.vue'

// Тестовые данные из задания
const items: LabeledTreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]
</script>

<template>
  <main class="main">
    <TreeGrid :items="items" />
  </main>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
}

#app {
  height: 100%;
}
</style>

<style scoped>
.main {
  height: 100%;
  padding: 16px;
  background: #f3f2f1;
}
</style>
