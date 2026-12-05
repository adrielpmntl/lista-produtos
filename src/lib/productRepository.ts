import type { ImageValue, ImportedProduct, ImportMode, Priority, Product, ProductInput } from '../types/product';
import { primeImage } from './imageCache';
import { normalizePriority } from './priority';
import { getSupabase, IMAGE_BUCKET } from './supabase';
import { storeFromUrl } from './url';

const TABLE = 'products';
const COLUMNS =
  'id,url,name,price,store,priority,image_auto_path,image_upload_path,purchased_at,created_at,updated_at';
const IMPORT_BATCH_SIZE = 4;

type ImageKind = 'auto' | 'upload';

interface ProductRow {
  id: string;
  url: string;
  name: string;
  price: number;
  store: string;
  priority: string | null;
  image_auto_path: string | null;
  image_upload_path: string | null;
  purchased_at: string | null;
  created_at: string;
  updated_at: string;
}

function toIso(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

function fromRow(row: ProductRow): Product {
  return {
    id: row.id,
    url: row.url,
    name: row.name,
    price: row.price,
    store: row.store,
    priority: normalizePriority(row.priority),
    imageAutoPath: row.image_auto_path,
    imageUploadPath: row.image_upload_path,
    purchasedAt: row.purchased_at ? Date.parse(row.purchased_at) : null,
    createdAt: Date.parse(row.created_at),
    updatedAt: Date.parse(row.updated_at),
  };
}

async function currentUserId(): Promise<string> {
  const { data } = await getSupabase().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Not signed in');
  return id;
}

function extensionFor(blob: Blob): string {
  if (blob.type === 'image/jpeg') return 'jpg';
  if (blob.type === 'image/png') return 'png';
  return 'webp';
}

async function uploadImage(userId: string, productId: string, kind: ImageKind, blob: Blob): Promise<string> {
  const suffix = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  const path = `${userId}/${productId}/${kind}-${Date.now()}-${suffix}.${extensionFor(blob)}`;
  const { error } = await getSupabase()
    .storage.from(IMAGE_BUCKET)
    .upload(path, blob, { contentType: blob.type || 'image/webp', upsert: false });
  if (error) throw error;
  primeImage(path, blob);
  return path;
}

function resolveImage(
  value: ImageValue,
  userId: string,
  productId: string,
  kind: ImageKind,
): Promise<string | null> {
  return value instanceof Blob ? uploadImage(userId, productId, kind, value) : Promise.resolve(value);
}

async function removeFiles(paths: Array<string | null>): Promise<void> {
  const list = paths.filter((path): path is string => Boolean(path));
  if (list.length === 0) return;
  await getSupabase().storage.from(IMAGE_BUCKET).remove(list);
}

function uploadedPaths(paths: Array<string | null>, values: ImageValue[]): Array<string | null> {
  return paths.filter((path, index) => values[index] instanceof Blob && path !== null);
}

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await getSupabase().from(TABLE).select(COLUMNS).order('created_at');
  if (error) throw error;
  return (data as ProductRow[]).map(fromRow);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const userId = await currentUserId();
  const id = crypto.randomUUID();
  const autoPath = await resolveImage(input.imageAuto, userId, id, 'auto');
  const uploadPath = await resolveImage(input.imageUpload, userId, id, 'upload');

  const { data, error } = await getSupabase()
    .from(TABLE)
    .insert({
      id,
      url: input.url,
      name: input.name,
      price: input.price,
      store: storeFromUrl(input.url),
      priority: input.priority,
      image_auto_path: autoPath,
      image_upload_path: uploadPath,
    })
    .select(COLUMNS)
    .single();

  if (error) {
    await removeFiles(uploadedPaths([autoPath, uploadPath], [input.imageAuto, input.imageUpload])).catch(() => undefined);
    throw error;
  }
  return fromRow(data as ProductRow);
}

export async function updateProduct(product: Product, input: ProductInput): Promise<Product> {
  const userId = await currentUserId();
  const autoPath = await resolveImage(input.imageAuto, userId, product.id, 'auto');
  const uploadPath = await resolveImage(input.imageUpload, userId, product.id, 'upload');

  const { data, error } = await getSupabase()
    .from(TABLE)
    .update({
      url: input.url,
      name: input.name,
      price: input.price,
      store: storeFromUrl(input.url),
      priority: input.priority,
      image_auto_path: autoPath,
      image_upload_path: uploadPath,
      updated_at: toIso(Date.now()),
    })
    .eq('id', product.id)
    .select(COLUMNS)
    .single();

  if (error) {
    await removeFiles(uploadedPaths([autoPath, uploadPath], [input.imageAuto, input.imageUpload])).catch(() => undefined);
    throw error;
  }

  const keep = new Set([autoPath, uploadPath]);
  await removeFiles([product.imageAutoPath, product.imageUploadPath].filter((path) => !keep.has(path))).catch(
    () => undefined,
  );
  return fromRow(data as ProductRow);
}

export async function patchProduct(
  id: string,
  patch: { priority?: Priority | null; purchasedAt?: number | null },
): Promise<Product> {
  const changes: Record<string, unknown> = { updated_at: toIso(Date.now()) };
  if (patch.priority !== undefined) changes.priority = patch.priority;
  if (patch.purchasedAt !== undefined) {
    changes.purchased_at = patch.purchasedAt === null ? null : toIso(patch.purchasedAt);
  }
  const { data, error } = await getSupabase().from(TABLE).update(changes).eq('id', id).select(COLUMNS).single();
  if (error) throw error;
  return fromRow(data as ProductRow);
}

export async function deleteAccountData(products: Product[]): Promise<void> {
  await removeFiles(products.flatMap((product) => [product.imageAutoPath, product.imageUploadPath]));
  const { error } = await getSupabase().rpc('delete_own_account');
  if (error) throw error;
}

export async function deleteProduct(product: Product): Promise<void> {
  const { error } = await getSupabase().from(TABLE).delete().eq('id', product.id);
  if (error) throw error;
  await removeFiles([product.imageAutoPath, product.imageUploadPath]).catch(() => undefined);
}

async function insertImported(userId: string, item: ImportedProduct): Promise<Product> {
  const autoPath = item.imageAuto ? await uploadImage(userId, item.id, 'auto', item.imageAuto) : null;
  const uploadPath = item.imageUpload ? await uploadImage(userId, item.id, 'upload', item.imageUpload) : null;
  const { data, error } = await getSupabase()
    .from(TABLE)
    .insert({
      id: item.id,
      url: item.url,
      name: item.name,
      price: item.price,
      store: item.store,
      priority: item.priority,
      image_auto_path: autoPath,
      image_upload_path: uploadPath,
      purchased_at: item.purchasedAt === null ? null : toIso(item.purchasedAt),
      created_at: toIso(item.createdAt),
      updated_at: toIso(item.updatedAt),
    })
    .select(COLUMNS)
    .single();
  if (error) {
    await removeFiles([autoPath, uploadPath]).catch(() => undefined);
    throw error;
  }
  return fromRow(data as ProductRow);
}

export async function importProducts(
  items: ImportedProduct[],
  mode: ImportMode,
  existing: Product[],
): Promise<Product[]> {
  const userId = await currentUserId();

  if (mode === 'replace' && existing.length > 0) {
    const { error } = await getSupabase()
      .from(TABLE)
      .delete()
      .in(
        'id',
        existing.map((product) => product.id),
      );
    if (error) throw error;
    await removeFiles(existing.flatMap((product) => [product.imageAutoPath, product.imageUploadPath])).catch(
      () => undefined,
    );
  }

  const existingIds = new Set(mode === 'merge' ? existing.map((product) => product.id) : []);
  const pending = items.filter((item) => !existingIds.has(item.id));
  const inserted: Product[] = [];
  for (let index = 0; index < pending.length; index += IMPORT_BATCH_SIZE) {
    const batch = pending.slice(index, index + IMPORT_BATCH_SIZE);
    inserted.push(...(await Promise.all(batch.map((item) => insertImported(userId, item)))));
  }
  return inserted;
}
