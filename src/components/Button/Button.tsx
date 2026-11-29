import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/classNames';
import styles from './Button.module.css';

type Variant = 'primary' | 'danger';
type Size = 'regular' | 'compact';

interface StyleProps {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

function classFor({ variant = 'primary', size = 'regular', fullWidth = false }: StyleProps, extra?: string) {
  return cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, extra);
}

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = 'button',
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={classFor({ variant, size, fullWidth }, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: StyleProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={classFor({ variant, size, fullWidth }, className)} {...props} />;
}
