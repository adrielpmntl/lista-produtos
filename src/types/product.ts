export type Priority = 'low' | 'medium' | 'high';

export type PriorityFilter = Priority | 'none';

export type ImageValue = Blob | string | null;

export interface Product {
  id: string;
  url: string;
  name: string;
  price: number;
  store: string;
  imageAutoPath: string | null;
  imageUploadPath: string | null;
  priority: Priority | null;
  purchasedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ProductInput {
  url: string;
  name: string;
  price: number;
  imageAuto: ImageValue;
  imageUpload: ImageValue;
  priority: Priority | null;
}

export interface ImportedProduct extends Omit<Product, 'imageAutoPath' | 'imageUploadPath'> {
  imageAuto: Blob | null;
  imageUpload: Blob | null;
}

export type SortOption = 'recent' | 'oldest' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc' | 'priority-desc' | 'store-asc';

export type ImportMode = 'replace' | 'merge';
