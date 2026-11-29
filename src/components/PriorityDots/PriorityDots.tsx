import { cx } from '../../lib/classNames';
import { priorityLevel } from '../../lib/priority';
import type { Priority } from '../../types/product';
import styles from './PriorityDots.module.css';

interface PriorityDotsProps {
  priority: Priority;
  className?: string;
}

export function PriorityDots({ priority, className }: PriorityDotsProps) {
  const level = priorityLevel(priority);
  return (
    <span className={cx(styles.dots, className)} aria-hidden="true">
      {Array.from({ length: level }, (_, index) => (
        <span key={index} className={styles.dot} />
      ))}
    </span>
  );
}
