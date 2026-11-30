import type { CSSProperties } from 'react';
import { usePurchaseSummary } from '../../hooks/usePurchaseSummary';
import { formatBrl } from '../../lib/price';
import type { Product } from '../../types/product';
import { PurchaseRow } from '../PurchaseRow/PurchaseRow';
import styles from './PurchasesPanel.module.css';

export const PURCHASES_TITLE_ID = 'purchases-title';

interface PurchasesPanelProps {
  products: Product[];
  onOpenProduct: (id: string) => void;
}

function itemsLabel(purchased: number, total: number): string {
  return `${purchased} de ${total} ${total === 1 ? 'item comprado' : 'itens comprados'}`;
}

export function PurchasesPanel({ products, onOpenProduct }: PurchasesPanelProps) {
  const { purchased, pending, spent, total, percent } = usePurchaseSummary(products);

  return (
    <div className={styles.panel}>
      <h2 id={PURCHASES_TITLE_ID} className={styles.title}>
        Minhas compras
      </h2>

      {products.length === 0 ? (
        <p className={styles.empty}>Nenhum produto na sua vitrine ainda.</p>
      ) : (
        <>
          <section className={styles.progress} aria-label="Progresso das compras">
            <div
              className={styles.track}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={`${formatBrl(spent)} gastos de ${formatBrl(total)}, ${percent}%`}
            >
              <div className={styles.fill} style={{ '--progress': `${percent}%` } as CSSProperties} />
            </div>
            <div className={styles.line}>
              <span>{formatBrl(spent)} gastos</span>
              <span>de {formatBrl(total)}</span>
            </div>
            <div className={styles.line}>
              <span>{itemsLabel(purchased.length, products.length)}</span>
              <span>{percent}%</span>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.heading}>
              Comprados <span aria-hidden="true">·</span> {purchased.length}
            </h3>
            {purchased.length > 0 ? (
              <ul className={styles.list}>
                {purchased.map((product) => (
                  <PurchaseRow key={product.id} product={product} onOpen={onOpenProduct} />
                ))}
              </ul>
            ) : (
              <p className={styles.note}>Nada comprado ainda.</p>
            )}
          </section>

          {pending.length > 0 ? (
            <section className={styles.section}>
              <h3 className={styles.heading}>
                Faltam <span aria-hidden="true">·</span> {pending.length}
              </h3>
              <ul className={styles.list}>
                {pending.map((product) => (
                  <PurchaseRow key={product.id} product={product} onOpen={onOpenProduct} />
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
