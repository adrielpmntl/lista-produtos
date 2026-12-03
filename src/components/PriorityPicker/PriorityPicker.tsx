import { PRIORITIES } from '../../lib/priority';
import type { Priority } from '../../types/product';
import { PriorityDots } from '../PriorityDots/PriorityDots';
import styles from './PriorityPicker.module.css';

interface PriorityPickerProps {
  id: string;
  value: Priority | null;
  onChange: (value: Priority | null) => void;
}

export function PriorityPicker({ id, value, onChange }: PriorityPickerProps) {
  const labelId = `${id}-label`;
  return (
    <div className={styles.picker} role="group" aria-labelledby={labelId}>
      <span id={labelId} className={styles.label}>
        Prioridade
      </span>
      <div className={styles.options}>
        {PRIORITIES.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={styles.option}
              aria-pressed={selected}
              title={selected ? 'Clique de novo para remover a prioridade' : undefined}
              onClick={() => onChange(selected ? null : option.value)}
            >
              <PriorityDots priority={option.value} />
              <span className={styles.text}>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
