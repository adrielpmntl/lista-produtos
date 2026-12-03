import { useCallback, useEffect, useRef, useState } from 'react';
import { describeDataError } from '../lib/dataErrors';
import * as repository from '../lib/productRepository';
import type { ImportedProduct, ImportMode, Priority, Product, ProductInput } from '../types/product';

export type ProductsStatus = 'loading' | 'ready' | 'error';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<ProductsStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const productsRef = useRef(products);
  const statusRef = useRef(status);

  useEffect(() => {
    productsRef.current = products;
    statusRef.current = status;
  }, [products, status]);

  const reload = useCallback(async () => {
    if (statusRef.current !== 'ready') setStatus('loading');
    try {
      setProducts(await repository.listProducts());
      setLoadError(null);
      setStatus('ready');
    } catch (error) {
      setLoadError(describeDataError(error, 'load'));
      setStatus((current) => (current === 'ready' ? 'ready' : 'error'));
    }
  }, []);

  useEffect(() => {
    void reload();
    const handleOnline = () => {
      if (statusRef.current === 'error') void reload();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [reload]);

  const replaceProduct = useCallback((product: Product) => {
    productsRef.current = productsRef.current.map((item) => (item.id === product.id ? product : item));
    setProducts((current) => current.map((item) => (item.id === product.id ? product : item)));
  }, []);

  const addProduct = useCallback(async (input: ProductInput) => {
    const product = await repository.createProduct(input);
    setProducts((current) => [...current, product]);
    return product;
  }, []);

  const updateProduct = useCallback(
    async (original: Product, input: ProductInput) => {
      const product = await repository.updateProduct(original, input);
      replaceProduct(product);
      return product;
    },
    [replaceProduct],
  );

  const setPriority = useCallback(
    async (id: string, priority: Priority | null) => {
      replaceProduct(await repository.patchProduct(id, { priority }));
    },
    [replaceProduct],
  );

  const setPurchasedAt = useCallback(
    async (id: string, purchasedAt: number | null) => {
      replaceProduct(await repository.patchProduct(id, { purchasedAt }));
    },
    [replaceProduct],
  );

  const removeProduct = useCallback(async (id: string) => {
    const product = productsRef.current.find((item) => item.id === id);
    if (!product) return;
    await repository.deleteProduct(product);
    setProducts((current) => current.filter((item) => item.id !== id));
  }, []);

  const importProducts = useCallback(async (incoming: ImportedProduct[], mode: ImportMode) => {
    const inserted = await repository.importProducts(incoming, mode, productsRef.current);
    setProducts((current) => (mode === 'replace' ? inserted : [...current, ...inserted]));
  }, []);

  return {
    products,
    status,
    loadError,
    loaded: status === 'ready',
    reload,
    addProduct,
    updateProduct,
    setPriority,
    setPurchasedAt,
    removeProduct,
    importProducts,
  };
}
