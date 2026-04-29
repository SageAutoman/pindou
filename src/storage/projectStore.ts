import type { PindouProject } from '../domain/project';

export type ProjectStore = {
  save: (project: PindouProject) => Promise<void>;
  list: () => Promise<PindouProject[]>;
  read: (id: string) => Promise<PindouProject | undefined>;
  delete: (id: string) => Promise<void>;
};

export function createMemoryProjectStore(): ProjectStore {
  const projects = new Map<string, PindouProject>();
  return {
    async save(project) {
      projects.set(project.id, project);
    },
    async list() {
      return [...projects.values()].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    },
    async read(id) {
      return projects.get(id);
    },
    async delete(id) {
      projects.delete(id);
    }
  };
}

export function createIndexedDbProjectStore(databaseName = 'pindou', storeName = 'projects'): ProjectStore {
  async function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(storeName, { keyPath: 'id' });
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const database = await open();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(storeName, mode);
      const request = run(tx.objectStore(storeName));
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      tx.oncomplete = () => database.close();
      tx.onerror = () => reject(tx.error);
    });
  }

  return {
    async save(project) {
      await transaction('readwrite', (store) => store.put(project));
    },
    async list() {
      const projects = await transaction<PindouProject[]>('readonly', (store) => store.getAll());
      return projects.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    },
    async read(id) {
      return transaction<PindouProject | undefined>('readonly', (store) => store.get(id));
    },
    async delete(id) {
      await transaction('readwrite', (store) => store.delete(id));
    }
  };
}
