/** Тип идентификатора элемента - может быть числом или строкой */
export type ItemId = string | number

/** Базовый интерфейс элемента дерева */
export interface TreeItem {
  id: ItemId
  parent: ItemId | null
  [key: string]: unknown
}

/**
 * Класс хранилища древовидных данных
 *
 * @typeParam T - тип элемента, расширяющий TreeItem
 */
export class TreeStore<T extends TreeItem = TreeItem> {
  /** Исходный массив элементов */
  private items: T[]

  /** Индекс для быстрого доступа по id: O(1) */
  private itemMap: Map<ItemId, T>

  /** Индекс детей по parent id: O(1) */
  private childrenMap: Map<ItemId | null, T[]>

  /**
   * Создает новое хранилище TreeStore
   * @param items - массив элементов дерева
   */
  constructor(items: T[]) {
    // TODO: Нужен ли глубокий клон?
    this.items = [...items]
    this.itemMap = new Map()
    this.childrenMap = new Map()

    this.buildIndexes()
  }

  /**
   * Строит индексы для быстрого доступа
   * Выполняется один раз при инициализации - O(n)
   */
  private buildIndexes() {
    this.itemMap.clear()
    this.childrenMap.clear()

    for (const item of this.items) {
      // Индекс по id
      this.itemMap.set(item.id, item)

      // Индекс детей по parent
      const parentId = item.parent
      const siblings = this.childrenMap.get(parentId)
      if (siblings) {
        siblings.push(item)
      } else {
        this.childrenMap.set(parentId, [item])
      }
    }
  }

  /**
   * Возвращает исходный массив элементов
   * @returns Массив всех элементов
   */
  getAll(): T[] {
    return this.items
  }

  /**
   * Возвращает элемент по id
   * @param id - идентификатор элемента
   * @returns Элемент или undefined если не найден
   */
  getItem(id: ItemId): T | undefined {
    return this.itemMap.get(id)
  }

  /**
   * Возвращает прямых детей элемента
   * @param id - идентификатор родительского элемента
   * @returns Массив дочерних элементов (пустой если детей нет)
   */
  getChildren(id: ItemId): T[] {
    return this.childrenMap.get(id) ?? []
  }

  /**
   * Возвращает всех потомков элемента (рекурсивно)
   * @param id - идентификатор элемента
   * @returns Массив всех потомков на всех уровнях вложенности
   */
  getAllChildren(id: ItemId): T[] {
    const result: T[] = []
    const queue: ItemId[] = [id]

    while (queue.length > 0) {
      const currentId = queue.shift()!
      const children = this.childrenMap.get(currentId)

      if (children) {
        for (const child of children) {
          result.push(child)
          queue.push(child.id)
        }
      }
    }

    return result
  }

  /**
   * Возвращает цепочку родителей от элемента до корня
   * @param id - идентификатор элемента
   * @returns Массив родителей, начиная от самого элемента до корня
   */
  getAllParents(id: ItemId): T[] {
    const result: T[] = []
    let current = this.itemMap.get(id)

    while (current) {
      result.push(current)
      if (current.parent === null) {
        break
      }
      current = this.itemMap.get(current.parent)
    }

    return result
  }

  /**
   * Добавляет новый элемент в хранилище
   * @param item - новый элемент для добавления

   */
  addItem(item: T): void {
    this.items.push(item)
    this.itemMap.set(item.id, item)
    this.addToParent(item, item.parent)
  }

  /**
   * Удаляет элемент и всех его потомков из хранилища
   * @param id - идентификатор элемента для удаления
   */
  removeItem(id: ItemId) {
    const item = this.itemMap.get(id)
    if (!item) {
      return
    }

    // Собираем все id для удаления (сам элемент + все потомки)
    const idsToRemove = new Set<ItemId>([id])
    const allChildren = this.getAllChildren(id)
    for (const child of allChildren) {
      idsToRemove.add(child.id)
    }

    // Удаляем из массива
    this.items = this.items.filter((i) => !idsToRemove.has(i.id))

    // Удаляем из индекса itemMap
    for (const idToRemove of idsToRemove) {
      this.itemMap.delete(idToRemove)
      this.childrenMap.delete(idToRemove)
    }

    this.removeFromParent(id, item.parent)
  }

  /**
   * Обновляет существующий элемент в хранилище
   * @param item - обновленный элемент (должен содержать id)
   */
  updateItem(item: T): void {
    const existing = this.itemMap.get(item.id)
    if (!existing) {
      return
    }

    const oldParent = existing.parent
    const newParent = item.parent

    Object.assign(existing, item)

    if (oldParent === newParent) {
      return
    }

    this.removeFromParent(item.id, oldParent)
    this.addToParent(existing, newParent)
  }

  private removeFromParent(itemId: ItemId, parentId: ItemId | null) {
    const siblings = this.childrenMap.get(parentId)
    if (!siblings) {
      return
    }

    const index = siblings.findIndex((s) => s.id === itemId)
    if (index !== -1) {
      siblings.splice(index, 1)
    }

    if (siblings.length === 0) {
      this.childrenMap.delete(parentId)
    }
  }

  private addToParent(item: T, parentId: ItemId | null) {
    const siblings = this.childrenMap.get(parentId)
    if (siblings) {
      siblings.push(item)
    } else {
      this.childrenMap.set(parentId, [item])
    }
  }

  /**
   * Проверяет, есть ли у элемента дочерние элементы
   * @param id - идентификатор элемента
   * @returns true если есть дети, false если нет
   */
  hasChildren(id: ItemId): boolean {
    const children = this.childrenMap.get(id)
    return Boolean(children?.length)
  }

  /**
   * Возвращает корневые элементы (без родителя)
   * @returns Массив корневых элементов
   */
  getRootItems(): T[] {
    return this.childrenMap.get(null) ?? []
  }
}
