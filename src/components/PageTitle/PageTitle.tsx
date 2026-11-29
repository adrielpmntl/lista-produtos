import styles from './PageTitle.module.css';

interface PageTitleProps {
  total: number;
  visible: number;
  filtering: boolean;
}

function countLabel(total: number, visible: number, filtering: boolean): string | null {
  if (total === 0) return null;
  const noun = total === 1 ? 'produto' : 'produtos';
  return filtering ? `${visible} de ${total} ${noun}` : `${total} ${noun}`;
}

export function PageTitle({ total, visible, filtering }: PageTitleProps) {
  const label = countLabel(total, visible, filtering);
  return (
    <section className={styles.intro}>
      <h1 className={styles.title}>Minha vitrine</h1>
      {label ? (
        <p className={styles.count} aria-live="polite">
          {label}
        </p>
      ) : null}
    </section>
  );
}
