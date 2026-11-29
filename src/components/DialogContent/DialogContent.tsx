import type { ReactNode } from 'react';
import styles from './DialogContent.module.css';

interface DialogContentProps {
  titleId: string;
  title: string;
  body: ReactNode;
  actions: ReactNode;
  cancel?: ReactNode;
}

export function DialogContent({ titleId, title, body, actions, cancel }: DialogContentProps) {
  return (
    <div className={styles.dialog}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <div className={styles.body}>{body}</div>
      <div className={styles.footer}>
        {cancel ? <div className={styles.cancel}>{cancel}</div> : null}
        <div className={styles.actions}>{actions}</div>
      </div>
    </div>
  );
}
