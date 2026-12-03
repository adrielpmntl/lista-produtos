import { useState } from 'react';
import { useImageUrl } from '../../hooks/useImageUrl';
import { cx } from '../../lib/classNames';
import type { ImageValue } from '../../types/product';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  image: ImageValue;
  name: string;
  variant?: 'card' | 'detail' | 'preview' | 'thumb';
  className?: string;
}

export function ProductImage({ image, name, variant = 'card', className }: ProductImageProps) {
  const { url, failed } = useImageUrl(image);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const showPlaceholder = image === null || failed;

  return (
    <div className={cx(styles.tile, styles[variant], className)}>
      {showPlaceholder ? (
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
