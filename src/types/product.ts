export interface Product {
  id: string;
  url: string;
  name: string;
  price: number;
  store: string;
  imageAuto: Blob | null;
  imageUpload: Blob | null;
  createdAt: number;
  updatedAt: number;
}

export interface ProductInput {
  url: string;
  name: string;
  price: number;
  imageAuto: Blob | null;
  imageUpload: Blob | null;
}

export type SortOption = 'recent' | 'oldest' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

export type ImportMode = 'replace' | 'merge';
