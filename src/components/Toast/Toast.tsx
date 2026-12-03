import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { ToastData } from '../../hooks/useToast';
import { TextButton } from '../TextButton/TextButton';
import styles from './Toast.module.css';

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  return createPortal(
    <div className={styles.region} role="status" aria-live="polite">
      {toast ? (
        <div key={toast.id} className={styles.toast}>
          <p className={styles.message}>{toast.message}</p>
          {toast.actionLabel && toast.onAction ? (
            <TextButton
              tone="inverse"
              onClick={() => {
                toast.onAction?.();
                onDismiss();
              }}
            >
              {toast.actionLabel}
            </TextButton>
          ) : null}
          <button type="button" className={styles.close} onClick={onDismiss} aria-label="Fechar aviso">
            <X size={18} strokeWidth={1.25} />
          </button>
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
