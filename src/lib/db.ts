import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Product } from '../types/product';

interface VitrineSchema extends DBSchema {
  products: {
    key: string;
    value: Product;
  };
}

let databasePromise: Promise<IDBPDatabase<VitrineSchema>> | null = null;

function getDatabase(): Promise<IDBPDatabase<VitrineSchema>> {
  if (!databasePromise) {
    databasePromise = openDB<VitrineSchema>('vitrine', 1, {
      upgrade(database) {
        database.createObjectStore('products', { keyPath: 'id' });
      },
    });
  }
  return databasePromise;
}

export async function getAllProducts(): Promise<Product[]> {
  const database = await getDatabase();
  return database.getAll('products');
}

export async function saveProduct(product: Product): Promise<void> {
  const database = await getDatabase();
  await database.put('products', product);
}

export async function deleteProduct(id: string): Promise<void> {
  const database = await getDatabase();
  await database.delete('products', id);
}

export async function saveProducts(products: Product[], clearFirst: boolean): Promise<void> {
  const database = await getDatabase();
  const transaction = database.transaction('products', 'readwrite');
  if (clearFirst) await transaction.store.clear();
  await Promise.all(products.map((product) => transaction.store.put(product)));
  await transaction.done;
}
