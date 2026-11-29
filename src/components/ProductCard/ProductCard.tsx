import { formatBrl } from '../../lib/price';
import type { Product } from '../../types/product';
import { ProductImage } from '../ProductImage/ProductImage';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  onOpen: (id: string) => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const price = formatBrl(product.price);
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onOpen(product.id)}
      aria-label={`${product.name}, ${price}, ${product.store}`}
    >
      <ProductImage blob={product.imageUpload ?? product.imageAuto} name={product.name} />
      <span className={styles.name}>{product.name}</span>
      <span className={styles.price}>{price}</span>
      <span className={styles.store}>{product.store}</span>
    </button>
  );
}
