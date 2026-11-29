import { SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Drawer } from 'vaul';
import { useDismiss } from '../../hooks/useDismiss';
import { cx } from '../../lib/classNames';
import { FilterPanel, type FilterPanelProps } from '../FilterPanel/FilterPanel';
import styles from './FilterControl.module.css';

interface FilterControlProps extends FilterPanelProps {
  compact: boolean;
  active: boolean;
}

export function FilterControl({ compact, active, ...panelProps }: FilterControlProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => [anchorRef], []);
  const close = useCallback(() => setOpen(false), []);

  useDismiss(refs, close, open && !compact);

  const trigger = (
    <button
      type="button"
      className={cx(styles.trigger, compact && styles.iconOnly, open && styles.open)}
      onClick={() => setOpen((current) => !current)}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-label={compact ? (active ? 'Filtrar (filtro de preço ativo)' : 'Filtrar') : undefined}
    >
      {compact ? <SlidersHorizontal size={20} strokeWidth={1.25} aria-hidden="true" /> : <span>Filtrar</span>}
      {active ? <span className={styles.dot} aria-hidden="true" /> : null}
      {active && !compact ? <span className="visually-hidden">(filtro de preço ativo)</span> : null}
    </button>
  );

  if (compact) {
    return (
      <>
        {trigger}
        <Drawer.Root open={open} onOpenChange={setOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className={styles.sheetOverlay} />
            <Drawer.Content className={styles.sheet} aria-describedby={undefined}>
              <Drawer.Handle className={styles.handle} />
              <div className={styles.sheetHeader}>
                <Drawer.Title className={styles.sheetTitle}>Filtrar</Drawer.Title>
                <Drawer.Close className={styles.sheetClose} aria-label="Fechar">
                  <X size={22} strokeWidth={1.25} />
                </Drawer.Close>
              </div>
              <div className={styles.sheetBody}>
                <FilterPanel {...panelProps} />
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      </>
    );
  }

  return (
    <div ref={anchorRef} className={styles.anchor}>
      {trigger}
      {open ? (
        <div className={styles.popover} role="dialog" aria-label="Filtrar e ordenar">
          <FilterPanel {...panelProps} />
        </div>
      ) : null}
    </div>
  );
}
