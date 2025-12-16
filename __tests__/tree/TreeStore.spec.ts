import { describe, it, expect, beforeEach } from 'vitest';
import { TreeStore, type TreeItem } from '../../src/domain/TreeStore';

// Тестовые данные из задания
interface TestItem extends TreeItem {
  label: string;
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
];

describe('TreeStore', () => {
  let store: TreeStore<TestItem>;

  beforeEach(() => {
    store = new TreeStore(createTestItems());
  });

  describe('getAll', () => {
    it('должен возвращать все элементы', () => {
      const all = store.getAll();
      expect(all).toHaveLength(8);
    });

    it('должен возвращать массив', () => {
      const all = store.getAll();
      expect(Array.isArray(all)).toBe(true);
    });

    it('должен работать с пустым массивом', () => {
      const emptyStore = new TreeStore<TestItem>([]);
      expect(emptyStore.getAll()).toHaveLength(0);
    });
  });

  describe('getItem', () => {
    it('должен возвращать элемент по числовому id', () => {
      const item = store.getItem(1);
      expect(item).toBeDefined();
      expect(item?.label).toBe('Айтем 1');
    });

    it('должен возвращать элемент по строковому id', () => {
      const item = store.getItem('91064cee');
      expect(item).toBeDefined();
      expect(item?.label).toBe('Айтем 2');
    });

    it('должен возвращать undefined для несуществующего id', () => {
      const item = store.getItem(999);
      expect(item).toBeUndefined();
    });

    it('должен возвращать undefined для несуществующего строкового id', () => {
      const item = store.getItem('nonexistent');
      expect(item).toBeUndefined();
    });
  });

  describe('getChildren', () => {
    it('должен возвращать прямых детей для корневого элемента', () => {
      const children = store.getChildren(1);
      expect(children).toHaveLength(2);
      expect(children.map((c) => c.id)).toContain('91064cee');
      expect(children.map((c) => c.id)).toContain(3);
    });

    it('должен возвращать прямых детей для вложенного элемента', () => {
      const children = store.getChildren('91064cee');
      expect(children).toHaveLength(3);
      expect(children.map((c) => c.id)).toEqual(expect.arrayContaining([4, 5, 6]));
    });

    it('должен возвращать пустой массив для элемента без детей', () => {
      const children = store.getChildren(7);
      expect(children).toHaveLength(0);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const children = store.getChildren(999);
      expect(children).toHaveLength(0);
    });
  });

  describe('getAllChildren', () => {
    it('должен возвращать всех потомков рекурсивно', () => {
      const allChildren = store.getAllChildren(1);
      // Дети: '91064cee', 3
      // Дети '91064cee': 4, 5, 6
      // Дети 4: 7, 8
      expect(allChildren).toHaveLength(7);
    });

    it('должен возвращать всех потомков для вложенного элемента', () => {
      const allChildren = store.getAllChildren('91064cee');
      // Дети: 4, 5, 6
      // Дети 4: 7, 8
      expect(allChildren).toHaveLength(5);
    });

    it('должен возвращать всех потомков для элемента с двумя детьми', () => {
      const allChildren = store.getAllChildren(4);
      expect(allChildren).toHaveLength(2);
      expect(allChildren.map((c) => c.id)).toEqual(expect.arrayContaining([7, 8]));
    });

    it('должен возвращать пустой массив для листового элемента', () => {
      const allChildren = store.getAllChildren(7);
      expect(allChildren).toHaveLength(0);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const allChildren = store.getAllChildren(999);
      expect(allChildren).toHaveLength(0);
    });
  });

  describe('getAllParents', () => {
    it('должен возвращать цепочку от элемента до корня', () => {
      const parents = store.getAllParents(7);
      // 7 -> 4 -> '91064cee' -> 1
      expect(parents).toHaveLength(4);
      expect(parents[0]?.id).toBe(7);
      expect(parents[1]?.id).toBe(4);
      expect(parents[2]?.id).toBe('91064cee');
      expect(parents[3]?.id).toBe(1);
    });

    it('должен сохранять правильный порядок элементов', () => {
      const parents = store.getAllParents(8);
      // 8 -> 4 -> '91064cee' -> 1
      expect(parents.map((p) => p.id)).toEqual([8, 4, '91064cee', 1]);
    });

    it('должен возвращать только корневой элемент для корня', () => {
      const parents = store.getAllParents(1);
      expect(parents).toHaveLength(1);
      expect(parents[0]?.id).toBe(1);
    });

    it('должен работать для элемента первого уровня вложенности', () => {
      const parents = store.getAllParents('91064cee');
      expect(parents).toHaveLength(2);
      expect(parents[0]?.id).toBe('91064cee');
      expect(parents[1]?.id).toBe(1);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const parents = store.getAllParents(999);
      expect(parents).toHaveLength(0);
    });
  });

  describe('addItem', () => {
    it('должен добавлять новый элемент', () => {
      const newItem: TestItem = { id: 9, parent: 1, label: 'Новый элемент' };
      store.addItem(newItem);

      expect(store.getAll()).toHaveLength(9);
      expect(store.getItem(9)).toEqual(newItem);
    });

    it('должен добавлять элемент в список детей родителя', () => {
      const newItem: TestItem = { id: 9, parent: 1, label: 'Новый элемент' };
      store.addItem(newItem);

      const children = store.getChildren(1);
      expect(children.map((c) => c.id)).toContain(9);
    });

    it('должен добавлять корневой элемент', () => {
      const newItem: TestItem = { id: 10, parent: null, label: 'Новый корень' };
      store.addItem(newItem);

      expect(store.getItem(10)).toEqual(newItem);
      expect(store.getRootItems().map((r) => r.id)).toContain(10);
    });

    it('должен добавлять элемент со строковым id', () => {
      const newItem: TestItem = { id: 'new-string-id', parent: 3, label: 'Строковый ID' };
      store.addItem(newItem);

      expect(store.getItem('new-string-id')).toEqual(newItem);
      expect(store.getChildren(3).map((c) => c.id)).toContain('new-string-id');
    });
  });

  describe('removeItem', () => {
    it('должен удалять элемент без детей', () => {
      store.removeItem(7);

      expect(store.getItem(7)).toBeUndefined();
      expect(store.getAll()).toHaveLength(7);
    });

    it('должен удалять элемент из списка детей родителя', () => {
      store.removeItem(7);

      const children = store.getChildren(4);
      expect(children.map((c) => c.id)).not.toContain(7);
    });

    it('должен удалять элемент со всеми потомками', () => {
      store.removeItem('91064cee');
      // Удаляется: '91064cee', 4, 5, 6, 7, 8 (6 элементов)

      expect(store.getAll()).toHaveLength(2);
      expect(store.getItem('91064cee')).toBeUndefined();
      expect(store.getItem(4)).toBeUndefined();
      expect(store.getItem(7)).toBeUndefined();
    });

    it('должен удалять корневой элемент со всеми потомками', () => {
      store.removeItem(1);
      // Удаляется всё дерево

      expect(store.getAll()).toHaveLength(0);
    });

    it('не должен ничего делать для несуществующего id', () => {
      store.removeItem(999);
      expect(store.getAll()).toHaveLength(8);
    });
  });

  describe('updateItem', () => {
    it('должен обновлять поля элемента', () => {
      store.updateItem({ id: 1, parent: null, label: 'Обновленный Айтем 1' });

      const item = store.getItem(1);
      expect(item?.label).toBe('Обновленный Айтем 1');
    });

    it('должен сохранять ссылку на объект', () => {
      const originalItem = store.getItem(1);
      store.updateItem({ id: 1, parent: null, label: 'Обновленный' });

      expect(store.getItem(1)).toBe(originalItem);
    });

    it('должен обновлять parent и перемещать в новую группу', () => {
      // Перемещаем элемент 3 от родителя 1 к родителю '91064cee'
      store.updateItem({ id: 3, parent: '91064cee', label: 'Айтем 3' });

      expect(store.getChildren(1).map((c) => c.id)).not.toContain(3);
      expect(store.getChildren('91064cee').map((c) => c.id)).toContain(3);
    });

    it('должен делать элемент корневым', () => {
      store.updateItem({ id: 3, parent: null, label: 'Теперь корневой' });

      expect(store.getChildren(1).map((c) => c.id)).not.toContain(3);
      expect(store.getRootItems().map((r) => r.id)).toContain(3);
    });

    it('не должен ничего делать для несуществующего id', () => {
      const countBefore = store.getAll().length;
      store.updateItem({ id: 999, parent: null, label: 'Не существует' });

      expect(store.getAll()).toHaveLength(countBefore);
    });
  });

  describe('hasChildren', () => {
    it('должен возвращать true для элемента с детьми', () => {
      expect(store.hasChildren(1)).toBe(true);
      expect(store.hasChildren('91064cee')).toBe(true);
      expect(store.hasChildren(4)).toBe(true);
    });

    it('должен возвращать false для листового элемента', () => {
      expect(store.hasChildren(3)).toBe(false);
      expect(store.hasChildren(5)).toBe(false);
      expect(store.hasChildren(7)).toBe(false);
    });

    it('должен возвращать false для несуществующего элемента', () => {
      expect(store.hasChildren(999)).toBe(false);
    });
  });

  describe('getRootItems', () => {
    it('должен возвращать корневые элементы', () => {
      const roots = store.getRootItems();
      expect(roots).toHaveLength(1);
      expect(roots[0]?.id).toBe(1);
    });

    it('должен возвращать несколько корневых элементов', () => {
      store.addItem({ id: 100, parent: null, label: 'Второй корень' });

      const roots = store.getRootItems();
      expect(roots).toHaveLength(2);
    });
  });

  describe('Производительность', () => {
    it('должен эффективно работать с большим количеством элементов', () => {
      // Создаем большой набор данных
      const largeItems: TestItem[] = [];
      const itemCount = 10000;

      // Корневой элемент
      largeItems.push({ id: 0, parent: null, label: 'Root' });

      // Создаем глубокое дерево
      for (let i = 1; i < itemCount; i++) {
        largeItems.push({
          id: i,
          parent: Math.floor((i - 1) / 10) || null, // ~10 детей на родителя
          label: `Item ${i}`,
        });
      }

      const start = performance.now();
      const largeStore = new TreeStore(largeItems);
      const initTime = performance.now() - start;

      // Инициализация должна быть быстрой (< 100ms для 10000 элементов)
      expect(initTime).toBeLessThan(100);

      // Тестируем getItem
      const getItemStart = performance.now();
      for (let i = 0; i < 1000; i++) {
        largeStore.getItem(Math.floor(Math.random() * itemCount));
      }
      const getItemTime = performance.now() - getItemStart;
      expect(getItemTime).toBeLessThan(10); // 1000 операций за < 10ms

      // Тестируем getChildren
      const getChildrenStart = performance.now();
      for (let i = 0; i < 1000; i++) {
        largeStore.getChildren(Math.floor(Math.random() * itemCount));
      }
      const getChildrenTime = performance.now() - getChildrenStart;
      expect(getChildrenTime).toBeLessThan(10);
    });
  });

  describe('Граничные случаи', () => {
    it('должен корректно обрабатывать элемент со ссылкой на несуществующего родителя', () => {
      const items: TestItem[] = [{ id: 1, parent: 999, label: 'Сирота' }];
      const orphanStore = new TreeStore(items);

      expect(orphanStore.getItem(1)).toBeDefined();
      expect(orphanStore.getAllParents(1)).toHaveLength(1);
    });

    it('должен корректно работать с id = 0', () => {
      const items: TestItem[] = [
        { id: 0, parent: null, label: 'Нулевой' },
        { id: 1, parent: 0, label: 'Ребенок нуля' },
      ];
      const zeroStore = new TreeStore(items);

      expect(zeroStore.getItem(0)).toBeDefined();
      expect(zeroStore.getChildren(0)).toHaveLength(1);
    });

    it('должен корректно работать с пустой строкой как id', () => {
      const items: TestItem[] = [
        { id: '', parent: null, label: 'Пустая строка' },
        { id: 'child', parent: '', label: 'Ребенок' },
      ];
      const emptyIdStore = new TreeStore(items);

      expect(emptyIdStore.getItem('')).toBeDefined();
      expect(emptyIdStore.getChildren('')).toHaveLength(1);
    });
  });
});

