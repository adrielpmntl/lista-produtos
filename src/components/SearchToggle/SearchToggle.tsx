import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/classNames';
import styles from './SearchToggle.module.css';

interface SearchToggleProps {
  value: string;
  onChange: (value: string) => void;
  compact: boolean;
}

export function SearchToggle({ value, onChange, compact }: SearchToggleProps) {
  const [open, setOpen] = useState(value !== '');
  const inputRef = useRef<HTMLInputElement>(null);
  const expanded = open || value !== '';

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    onChange('');
    setOpen(false);
  };

  if (!expanded) {
    return (
      <button
        type="button"
        className={cx(styles.trigger, compact && styles.iconOnly)}
        onClick={() => setOpen(true)}
        aria-label={compact ? 'Pesquisar' : undefined}
      >
        <Search size={compact ? 21 : 17} strokeWidth={1.25} aria-hidden="true" />
        {compact ? null : <span>Pesquisar</span>}
      </button>
    );
  }

  return (
    <div className={cx(styles.field, compact && styles.overlay)} role="search">
      <Search className={styles.icon} size={compact ? 19 : 17} strokeWidth={1.25} aria-hidden="true" />
      <label className="visually-hidden" htmlFor="search">
        Pesquisar produtos
      </label>
      <input
        ref={inputRef}
        id="search"
        className={styles.input}
        type="search"
        value={value}
        placeholder="Pesquisar"
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => {
          if (value === '') setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            close();
            inputRef.current?.blur();
          }
        }}
      />
      <button
        type="button"
        className={styles.clear}
        onMouseDown={(event) => event.preventDefault()}
        onClick={close}
        aria-label="Limpar pesquisa"
      >
        <X size={compact ? 21 : 17} strokeWidth={1.25} />
      </button>
    </div>
  );
}
