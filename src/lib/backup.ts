import type { ImportedProduct, Product } from '../types/product';
import { formatIsoDay } from './date';
import { blobToDataUrl, dataUrlToBlob } from './image';
import { loadImageBlob } from './imageCache';
import { normalizePriority } from './priority';
import { storeFromUrl } from './url';

const BACKUP_APP = 'vitrine';
const BACKUP_VERSION = 2;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface BackupProduct extends Omit<Product, 'imageAutoPath' | 'imageUploadPath'> {
  imageAuto: string | null;
  imageUpload: string | null;
}

interface BackupFile {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  products: BackupProduct[];
}

async function imageAsDataUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  try {
    return await blobToDataUrl(await loadImageBlob(path));
  } catch {
    return null;
  }
}

async function toBackupProduct(product: Product): Promise<BackupProduct> {
  const { imageAutoPath, imageUploadPath, ...rest } = product;
  return {
    ...rest,
    imageAuto: await imageAsDataUrl(imageAutoPath),
    imageUpload: await imageAsDataUrl(imageUploadPath),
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

async function fromBackupProduct(value: unknown): Promise<ImportedProduct> {
  if (!isRecord(value)) throw new Error('Invalid product');
  const { id, url, name, price, store, createdAt, updatedAt } = value;
  if (
    typeof id !== 'string' ||
    !UUID_PATTERN.test(id) ||
    typeof url !== 'string' ||
    typeof name !== 'string' ||
    !name.trim() ||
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

export async function readBackup(file: File): Promise<ImportedProduct[]> {
  const parsed: unknown = JSON.parse(await file.text());
  if (!isRecord(parsed) || parsed.app !== BACKUP_APP || !Array.isArray(parsed.products)) {
    throw new Error('Invalid backup');
  }
  return Promise.all(parsed.products.map(fromBackupProduct));
}
