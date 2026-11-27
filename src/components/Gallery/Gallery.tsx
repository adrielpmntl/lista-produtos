import type { CSSProperties } from 'react';
import { useFadeSwap } from '../../hooks/useFadeSwap';
import { cx } from '../../lib/classNames';
import type { Product } from '../../types/product';
import { ProductCard } from '../ProductCard/ProductCard';
import styles from './Gallery.module.css';

const MAX_STAGGER = 12;

interface GalleryProps {
  products: Product[];
  transitionKey: string;
  onOpen: (id: string) => void;
}

export function Gallery({ products, transitionKey, onOpen }: GalleryProps) {
  const { shown, fading } = useFadeSwap(products, transitionKey);

  return (
    <ul className={cx(styles.grid, fading && styles.fading)}>
      {shown.map((product, index) => (
        <li
          key={product.id}
          className={styles.item}
          style={{ '--stagger': Math.min(index, MAX_STAGGER) } as CSSProperties}
        >
          <ProductCard product={product} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}
