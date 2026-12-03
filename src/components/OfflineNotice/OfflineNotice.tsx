import styles from './OfflineNotice.module.css';

export function OfflineNotice() {
  return (
    <p className={styles.notice} role="status">
      <span className={styles.dot} aria-hidden="true" />
      Sem conexão. As alterações não serão salvas até a internet voltar.
    </p>
  );
}
