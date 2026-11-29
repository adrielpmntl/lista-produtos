import { useCallback, useMemo, useState } from 'react';
import { compareProducts, DEFAULT_SORT } from '../lib/sort';
import { normalizeForSearch } from '../lib/text';
import type { Product, PriorityFilter, SortOption } from '../types/product';
import { useDebouncedValue } from './useDebouncedValue';

const PRICE_DEBOUNCE_MS = 350;

export function useProductFilters(products: Product[]) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>(DEFAULT_SORT);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [priorities, setPriorities] = useState<PriorityFilter[]>([]);

  const debouncedMin = useDebouncedValue(minPrice, PRICE_DEBOUNCE_MS);
  const debouncedMax = useDebouncedValue(maxPrice, PRICE_DEBOUNCE_MS);

  const normalizedQuery = normalizeForSearch(query);

  const visibleProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (normalizedQuery) {
          const haystack = normalizeForSearch(`${product.name} ${product.store}`);
          if (!haystack.includes(normalizedQuery)) return false;
        }
        if (debouncedMin !== null && product.price < debouncedMin) return false;
        if (debouncedMax !== null && product.price > debouncedMax) return false;
        if (priorities.length > 0 && !priorities.includes(product.priority ?? 'none')) return false;
        return true;
      })
      .sort(compareProducts(sort));
  }, [products, normalizedQuery, debouncedMin, debouncedMax, priorities, sort]);

  const visibleTotalPrice = useMemo(
    () => visibleProducts.reduce((sum, product) => sum + product.price, 0),
    [visibleProducts],
  );

  const hasActiveFilter = minPrice !== null || maxPrice !== null || priorities.length > 0;
  const isFiltering =
    normalizedQuery !== '' || debouncedMin !== null || debouncedMax !== null || priorities.length > 0;
  const transitionKey = `${normalizedQuery}|${sort}|${debouncedMin}|${debouncedMax}|${priorities.join(',')}`;

  const togglePriority = useCallback((value: PriorityFilter) => {
    setPriorities((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSort(DEFAULT_SORT);
    setMinPrice(null);
    setMaxPrice(null);
    setPriorities([]);
  }, []);

  const clearAll = useCallback(() => {
    setQuery('');
    clearFilters();
  }, [clearFilters]);

  return {
    query,
    setQuery,
    sort,
    setSort,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    visibleProducts,
    priorities,
    togglePriority,
    visibleTotalPrice,
    hasActiveFilter,
    isFiltering,
    transitionKey,
    clearFilters,
    clearAll,
  };
}
