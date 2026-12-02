export type Priority = 'low' | 'medium' | 'high';

export type PriorityFilter = Priority | 'none';

export interface Product {
  id: string;
  url: string;
  name: string;
  price: number;
  store: string;
  imageAuto: Blob | null;
  imageUpload: Blob | null;
  priority: Priority | null;
  purchasedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface ProductInput {
  url: string;
  name: string;
  price: number;
  imageAuto: Blob | null;
  imageUpload: Blob | null;
  priority: Priority | null;
}

export type SortOption = 'recent' | 'oldest' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc' | 'priority-desc' | 'store-asc';

export type ImportMode = 'replace' | 'merge';
