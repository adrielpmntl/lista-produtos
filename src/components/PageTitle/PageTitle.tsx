import { formatBrl } from '../../lib/price';
import styles from './PageTitle.module.css';

interface PageTitleProps {
  total: number;
  visible: number;
  visibleTotalPrice: number;
  filtering: boolean;
}

function countLabel(total: number, visible: number, filtering: boolean): string {
  const noun = total === 1 ? 'produto' : 'produtos';
  return filtering ? `${visible} de ${total} ${noun}` : `${total} ${noun}`;
}

export function PageTitle({ total, visible, visibleTotalPrice, filtering }: PageTitleProps) {
  return (
    <section className={styles.intro}>
      <h1 className={styles.title}>Minha vitrine</h1>
      {total > 0 ? (
        <p className={styles.summary} aria-live="polite">
          <span>{countLabel(total, visible, filtering)}</span>
          {visible > 0 ? (
            <>
              <span className={styles.separator} aria-hidden="true" />
              <span className="visually-hidden">, total de </span>
              <span className={styles.price}>{formatBrl(visibleTotalPrice)}</span>
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
