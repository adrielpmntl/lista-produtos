import { useCallback, useEffect, useState } from 'react';
import { deleteProduct, getAllProducts, saveProduct, saveProducts } from '../lib/db';
import { normalizePriority } from '../lib/priority';
import { storeFromUrl } from '../lib/url';
import type { ImportMode, Priority, Product, ProductInput } from '../types/product';

function withDefaults(product: Product): Product {
  return { ...product, priority: normalizePriority(product.priority) };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getAllProducts()
      .then((stored) => {
        if (active) setProducts(stored.map(withDefaults));
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const addProduct = useCallback(async (input: ProductInput) => {
    const now = Date.now();
    const product: Product = {
      ...input,
      id: crypto.randomUUID(),
      store: storeFromUrl(input.url),
      createdAt: now,
      updatedAt: now,
    };
    await saveProduct(product);
    setProducts((current) => [...current, product]);
    return product;
  }, []);

  const updateProduct = useCallback(async (original: Product, input: ProductInput) => {
    const product: Product = {
      ...original,
      ...input,
      store: storeFromUrl(input.url),
      updatedAt: Date.now(),
    };
    await saveProduct(product);
    setProducts((current) => current.map((item) => (item.id === product.id ? product : item)));
    return product;
  }, []);

  const setPriority = useCallback(async (original: Product, priority: Priority | null) => {
    const product: Product = { ...original, priority, updatedAt: Date.now() };
    await saveProduct(product);
    setProducts((current) => current.map((item) => (item.id === product.id ? product : item)));
  }, []);

  const removeProduct = useCallback(async (id: string) => {
    await deleteProduct(id);
    setProducts((current) => current.filter((item) => item.id !== id));
  }, []);

  const importProducts = useCallback(async (incoming: Product[], mode: ImportMode) => {
    if (mode === 'replace') {
      await saveProducts(incoming, true);
      setProducts(incoming);
      return;
    }
    const existingIds = new Set((await getAllProducts()).map((product) => product.id));
    const additions = incoming.filter((product) => !existingIds.has(product.id));
    await saveProducts(additions, false);
    setProducts((current) => [...current, ...additions]);
  }, []);

  return { products, loaded, addProduct, updateProduct, setPriority, removeProduct, importProducts };
}
