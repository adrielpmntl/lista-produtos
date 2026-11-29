import { PRIORITY_FILTERS } from '../../lib/priority';
import { SORT_OPTIONS } from '../../lib/sort';
import type { PriorityFilter, SortOption } from '../../types/product';
import { PriceInput } from '../PriceInput/PriceInput';
import { PriorityDots } from '../PriorityDots/PriorityDots';
import { TextButton } from '../TextButton/TextButton';
import styles from './FilterPanel.module.css';

export interface FilterPanelProps {
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  minPrice: number | null;
  onMinPriceChange: (value: number | null) => void;
  maxPrice: number | null;
  onMaxPriceChange: (value: number | null) => void;
  priorities: PriorityFilter[];
  onTogglePriority: (value: PriorityFilter) => void;
  onClear: () => void;
}

export function FilterPanel({
  sort,
  onSortChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  priorities,
  onTogglePriority,
  onClear,
}: FilterPanelProps) {
  return (
    <div className={styles.panel}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Ordenar</legend>
        <div className={styles.options} role="radiogroup">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={sort === option.value}
              className={styles.option}
              onClick={() => onSortChange(option.value)}
            >
              <span className={styles.marker} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Preço</legend>
        <div className={styles.prices}>
          <PriceInput
            id="filter-min"
            label="Mínimo"
            size="small"
            placeholder="R$ 0"
            value={minPrice}
            onChange={onMinPriceChange}
          />
          <PriceInput
            id="filter-max"
            label="Máximo"
            size="small"
            placeholder="Sem limite"
            value={maxPrice}
            onChange={onMaxPriceChange}
          />
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Prioridade</legend>
        <div className={styles.options}>
          {PRIORITY_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={priorities.includes(option.value)}
              className={styles.option}
              onClick={() => onTogglePriority(option.value)}
            >
              <span className={styles.checkbox} aria-hidden="true" />
              {option.label}
              {option.value !== 'none' ? <PriorityDots className={styles.dots} priority={option.value} /> : null}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={styles.footer}>
        <TextButton onClick={onClear}>Limpar</TextButton>
      </div>
    </div>
  );
}
