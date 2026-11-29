import { Plus } from 'lucide-react';
import { useScrolled } from '../../hooks/useScrolled';
import { cx } from '../../lib/classNames';
import { Button } from '../Button/Button';
import { FilterControl } from '../FilterControl/FilterControl';
import type { FilterPanelProps } from '../FilterPanel/FilterPanel';
import { SearchToggle } from '../SearchToggle/SearchToggle';
import styles from './Header.module.css';

interface HeaderProps {
  compact: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  filters: FilterPanelProps;
  filterActive: boolean;
  onAdd: () => void;
}

export function Header({ compact, query, onQueryChange, filters, filterActive, onAdd }: HeaderProps) {
  const scrolled = useScrolled();

  return (
    <header className={cx(styles.header, scrolled && styles.scrolled)}>
      <a
        className={styles.logo}
        href="/"
        onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        Vitrine
      </a>
      <nav className={styles.actions} aria-label="Ações da vitrine">
        <SearchToggle value={query} onChange={onQueryChange} compact={compact} />
        <FilterControl compact={compact} active={filterActive} {...filters} />
        {compact ? (
          <button type="button" className={styles.addIcon} onClick={onAdd} aria-label="Adicionar produto">
            <Plus size={20} strokeWidth={1.5} />
          </button>
        ) : (
          <Button size="compact" onClick={onAdd}>
            <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
            Adicionar
          </Button>
        )}
      </nav>
    </header>
  );
}
