import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/classNames';
import styles from './TextButton.module.css';

type Tone = 'default' | 'muted' | 'danger' | 'inverse';

interface StyleProps {
  tone?: Tone;
  active?: boolean;
}

export function TextButton({
  tone = 'default',
  active = false,
  className,
  type = 'button',
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cx(styles.link, styles[tone], active && styles.active, className)} {...props} />
  );
}

export function TextLink({
  tone = 'default',
  active = false,
  className,
  ...props
}: StyleProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cx(styles.link, styles[tone], active && styles.active, className)} {...props} />;
}
