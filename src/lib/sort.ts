import type { Product, SortOption } from '../types/product';
import { priorityLevel } from './priority';

export const DEFAULT_SORT: SortOption = 'recent';

export const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'oldest', label: 'Mais antigos' },
  { value: 'name-asc', label: 'Nome (A–Z)' },
  { value: 'name-desc', label: 'Nome (Z–A)' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'priority-desc', label: 'Maior prioridade' },
  { value: 'store-asc', label: 'Loja (A–Z)' },
];

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

function compareStores(a: Product, b: Product): number {
  if (!a.store || !b.store) return Number(!a.store) - Number(!b.store);
  return collator.compare(a.store, b.store);
}

export function compareProducts(option: SortOption): (a: Product, b: Product) => number {
  switch (option) {
    case 'recent':
      return (a, b) => b.createdAt - a.createdAt;
    case 'oldest':
      return (a, b) => a.createdAt - b.createdAt;
    case 'name-asc':
      return (a, b) => collator.compare(a.name, b.name);
    case 'name-desc':
      return (a, b) => collator.compare(b.name, a.name);
    case 'price-asc':
      return (a, b) => a.price - b.price || b.createdAt - a.createdAt;
    case 'price-desc':
      return (a, b) => b.price - a.price || b.createdAt - a.createdAt;
    case 'priority-desc':
      return (a, b) => priorityLevel(b.priority) - priorityLevel(a.priority) || b.createdAt - a.createdAt;
    case 'store-asc':
      return (a, b) => compareStores(a, b) || b.createdAt - a.createdAt;
  }
}
