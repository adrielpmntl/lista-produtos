import { X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../lib/classNames';
import { isTopModal, pushModal, removeModal } from '../../lib/modalStack';
import styles from './Modal.module.css';

const EXIT_MS = 280;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  size: 'form' | 'detail' | 'dialog' | 'side';
  children: ReactNode;
}

export function Modal({ open, onClose, labelledBy, size, children }: ModalProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [zIndex, setZIndex] = useState(100);
  const panelRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(Symbol('modal'));
  const onCloseRef = useRef(onClose);
  const contentRef = useRef(children);

  if (open) contentRef.current = children;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !mounted) return;
    const id = idRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setZIndex(pushModal(id));

    const frame = window.requestAnimationFrame(() => {
      setVisible(true);
      const panel = panelRef.current;
      const target = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel;
      target?.focus({ preventScroll: true });
    });

    const handleKey = (event: KeyboardEvent) => {
      if (!isTopModal(id)) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKey);
      removeModal(id);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open, mounted]);

  if (!mounted) return null;

  return createPortal(
    <div className={cx(styles.root, styles[size], visible && styles.visible)} style={{ zIndex }}>
      <div className={styles.overlay} onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar">
          <X size={22} strokeWidth={1.25} />
        </button>
        {contentRef.current}
      </div>
    </div>,
    document.body,
  );
}
