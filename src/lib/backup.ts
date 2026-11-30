import type { Product } from '../types/product';
import { formatIsoDay } from './date';
import { normalizePriority } from './priority';
import { blobToDataUrl, dataUrlToBlob } from './image';
import { storeFromUrl } from './url';

const BACKUP_APP = 'vitrine';
const BACKUP_VERSION = 1;

interface BackupProduct extends Omit<Product, 'imageAuto' | 'imageUpload'> {
  imageAuto: string | null;
  imageUpload: string | null;
}

interface BackupFile {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  products: BackupProduct[];
}

async function toBackupProduct(product: Product): Promise<BackupProduct> {
  return {
    ...product,
    imageAuto: product.imageAuto ? await blobToDataUrl(product.imageAuto) : null,
    imageUpload: product.imageUpload ? await blobToDataUrl(product.imageUpload) : null,
  };
}

export async function createBackup(products: Product[]): Promise<Blob> {
  const file: BackupFile = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    products: await Promise.all(products.map(toBackupProduct)),
  };
  return new Blob([JSON.stringify(file)], { type: 'application/json' });
}

export function backupFileName(date: Date = new Date()): string {
  return `vitrine-backup-${formatIsoDay(date)}.json`;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function optionalImage(value: unknown): Promise<Blob | null> {
  if (typeof value !== 'string' || !value.startsWith('data:image/')) return null;
  return dataUrlToBlob(value);
}

async function fromBackupProduct(value: unknown): Promise<Product> {
  if (!isRecord(value)) throw new Error('Invalid product');
  const { id, url, name, price, store, createdAt, updatedAt } = value;
  if (
    typeof id !== 'string' ||
    typeof url !== 'string' ||
    typeof name !== 'string' ||
    typeof price !== 'number' ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    typeof createdAt !== 'number'
  ) {
    throw new Error('Invalid product');
  }
  return {
    id,
    url,
    name,
    price,
    store: typeof store === 'string' && store ? store : storeFromUrl(url),
    imageAuto: await optionalImage(value.imageAuto),
    imageUpload: await optionalImage(value.imageUpload),
    priority: normalizePriority(value.priority),
    purchasedAt: typeof value.purchasedAt === 'number' ? value.purchasedAt : null,
    createdAt,
    updatedAt: typeof updatedAt === 'number' ? updatedAt : createdAt,
  };
}

export async function readBackup(file: File): Promise<Product[]> {
  const parsed: unknown = JSON.parse(await file.text());
  if (!isRecord(parsed) || parsed.app !== BACKUP_APP || !Array.isArray(parsed.products)) {
    throw new Error('Invalid backup');
  }
  return Promise.all(parsed.products.map(fromBackupProduct));
}
