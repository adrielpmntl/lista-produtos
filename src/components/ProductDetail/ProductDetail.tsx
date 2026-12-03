import { ArrowUpRight } from 'lucide-react';
import { formatShortDate } from '../../lib/date';
import { formatBrl } from '../../lib/price';
import type { Priority, Product } from '../../types/product';
import { ButtonLink } from '../Button/Button';
import { PriorityPicker } from '../PriorityPicker/PriorityPicker';
import { ProductImage } from '../ProductImage/ProductImage';
import { TextButton } from '../TextButton/TextButton';
import styles from './ProductDetail.module.css';

export const PRODUCT_DETAIL_TITLE_ID = 'product-detail-title';

interface ProductDetailProps {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
  onPriorityChange: (priority: Priority | null) => void;
  onTogglePurchased: () => void;
}

export function ProductDetail({
  product,
  onEdit,
  onDelete,
  onPriorityChange,
  onTogglePurchased,
}: ProductDetailProps) {
  const purchased = product.purchasedAt !== null;
  return (
    <article className={styles.detail}>
      <ProductImage
        className={styles.image}
        image={product.imageUploadPath ?? product.imageAutoPath}
        name={product.name}
        variant="detail"
      />
      <div className={styles.info}>
        {product.store ? <p className={styles.store}>{product.store}</p> : null}
        <h2 id={PRODUCT_DETAIL_TITLE_ID} className={styles.name}>
          {product.name}
        </h2>
        <p className={styles.price}>{formatBrl(product.price)}</p>
        <div className={styles.priority}>
          <PriorityPicker id="detail-priority" value={product.priority} onChange={onPriorityChange} />
        </div>
        <p className={styles.date}>Adicionado em {formatShortDate(product.createdAt)}</p>
        {purchased ? (
          <p className={styles.purchased}>Comprado em {formatShortDate(product.purchasedAt ?? 0)}</p>
        ) : null}
        {product.url ? (
          <a className={styles.url} href={product.url} target="_blank" rel="noopener noreferrer">
            {product.url}
          </a>
        ) : null}
        <div className={styles.actions}>
          {product.url ? (
            <ButtonLink href={product.url} target="_blank" rel="noopener noreferrer" fullWidth>
              Ver na loja
              <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
            </ButtonLink>
          ) : null}
          <div className={styles.secondary}>
            <TextButton onClick={onTogglePurchased}>
              {purchased ? 'Desmarcar compra' : 'Marcar como comprado'}
            </TextButton>
            <TextButton onClick={onEdit}>Editar</TextButton>
            <TextButton tone="danger" onClick={onDelete}>
              Excluir
            </TextButton>
          </div>
        </div>
      </div>
    </article>
  );
}
