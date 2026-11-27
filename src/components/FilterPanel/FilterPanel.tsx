import { SORT_OPTIONS } from '../../lib/sort';
import type { SortOption } from '../../types/product';
import { PriceInput } from '../PriceInput/PriceInput';
import { TextButton } from '../TextButton/TextButton';
import styles from './FilterPanel.module.css';

export interface FilterPanelProps {
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  minPrice: number | null;
  onMinPriceChange: (value: number | null) => void;
  maxPrice: number | null;
  onMaxPriceChange: (value: number | null) => void;
  onClear: () => void;
}

export function FilterPanel({
  sort,
  onSortChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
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

      <div className={styles.footer}>
        <TextButton onClick={onClear}>Limpar</TextButton>
      </div>
    </div>
  );
}
