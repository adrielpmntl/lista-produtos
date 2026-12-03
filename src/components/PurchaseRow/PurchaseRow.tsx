import { cx } from '../../lib/classNames';
import { formatShortDate } from '../../lib/date';
import { formatBrl } from '../../lib/price';
import type { Product } from '../../types/product';
import { PriorityDots } from '../PriorityDots/PriorityDots';
import { ProductImage } from '../ProductImage/ProductImage';
import styles from './PurchaseRow.module.css';

interface PurchaseRowProps {
  product: Product;
  onOpen: (id: string) => void;
}

export function PurchaseRow({ product, onOpen }: PurchaseRowProps) {
  const purchased = product.purchasedAt !== null;
  const detail = purchased ? `Comprado em ${formatShortDate(product.purchasedAt ?? 0)}` : product.store;

  return (
    <li className={cx(styles.item, !purchased && styles.pending)}>
      <button type="button" className={styles.row} onClick={() => onOpen(product.id)}>
        <ProductImage
          className={styles.thumb}
          image={product.imageUploadPath ?? product.imageAutoPath}
          name={product.name}
          variant="thumb"
        />
        <span className={styles.text}>
          <span className={styles.top}>
            <span className={styles.name}>{product.name}</span>
            {!purchased && product.priority ? (
              <PriorityDots className={styles.priority} priority={product.priority} />
            ) : null}
            <span className={styles.price}>{formatBrl(product.price)}</span>
          </span>
          {detail ? <span className={styles.detail}>{detail}</span> : null}
        </span>
      </button>
    </li>
  );
}
