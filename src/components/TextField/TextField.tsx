import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/classNames';
import styles from './TextField.module.css';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  message?: string | null;
  hint?: ReactNode;
  size?: 'large' | 'small';
}

export function TextField({
  id,
  label,
  value,
  onValueChange,
  message,
  hint,
  size = 'large',
  className,
  ...inputProps
}: TextFieldProps) {
  const messageId = `${id}-message`;
  return (
    <div className={cx(styles.field, styles[size], message && styles.invalid, className)}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={styles.input}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        {...inputProps}
      />
      <div className={styles.below} aria-live="polite">
        {message ? (
          <p id={messageId} className={styles.message}>
            {message}
          </p>
        ) : null}
        {hint}
      </div>
    </div>
  );
}
