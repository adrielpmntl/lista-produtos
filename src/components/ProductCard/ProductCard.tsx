import { formatBrl } from '../../lib/price';
import { priorityLabel } from '../../lib/priority';
import type { Product } from '../../types/product';
import { PriorityDots } from '../PriorityDots/PriorityDots';
import { ProductImage } from '../ProductImage/ProductImage';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  onOpen: (id: string) => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const price = formatBrl(product.price);
  const store = product.store ? `, ${product.store}` : '';
  const priority = product.priority ? `, prioridade ${priorityLabel(product.priority).toLowerCase()}` : '';
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onOpen(product.id)}
      aria-label={`${product.name}, ${price}${store}${priority}`}
    >
      <span className={styles.media}>
        <ProductImage image={product.imageUploadPath ?? product.imageAutoPath} name={product.name} />
        {product.priority ? <PriorityDots className={styles.priority} priority={product.priority} /> : null}
      </span>
      <span className={styles.name}>{product.name}</span>
      <span className={styles.price}>{price}</span>
      {product.store ? <span className={styles.store}>{product.store}</span> : null}
    </button>
  );
}
