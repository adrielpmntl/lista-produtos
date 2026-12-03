import { useMemo } from 'react';
import { priorityLevel } from '../lib/priority';
import type { Product } from '../types/product';

export function usePurchaseSummary(products: Product[]) {
  return useMemo(() => {
    const purchased = products
      .filter((product) => product.purchasedAt !== null)
      .sort((a, b) => (b.purchasedAt ?? 0) - (a.purchasedAt ?? 0));
    const pending = products
      .filter((product) => product.purchasedAt === null)
      .sort((a, b) => priorityLevel(b.priority) - priorityLevel(a.priority) || b.createdAt - a.createdAt);
    const spent = purchased.reduce((sum, product) => sum + product.price, 0);
    const total = products.reduce((sum, product) => sum + product.price, 0);
    const percent = total > 0 ? Math.round((spent / total) * 100) : 0;
    return { purchased, pending, spent, total, percent };
  }, [products]);
}
