import { useState } from 'react';
import { cx } from '../../lib/classNames';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  blob: Blob | null;
  name: string;
  variant?: 'card' | 'detail' | 'preview' | 'thumb';
  className?: string;
}

export function ProductImage({ blob, name, variant = 'card', className }: ProductImageProps) {
  const url = useObjectUrl(blob);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  return (
    <div className={cx(styles.tile, styles[variant], className)}>
      {blob === null ? (
        <span className={styles.placeholder} aria-hidden="true">
          {name}
        </span>
      ) : null}
      {url ? (
        <img
          className={cx(styles.image, loadedUrl === url && styles.loaded)}
          src={url}
          alt={name}
          draggable={false}
          onLoad={() => setLoadedUrl(url)}
        />
      ) : null}
    </div>
  );
}
