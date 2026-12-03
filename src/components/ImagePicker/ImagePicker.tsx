import { useRef, useState, type DragEvent } from 'react';
import { cx } from '../../lib/classNames';
import { SUPPORTED_UPLOAD_TYPES } from '../../lib/image';
import type { ImageValue } from '../../types/product';
import { ProductImage } from '../ProductImage/ProductImage';
import { TextButton } from '../TextButton/TextButton';
import styles from './ImagePicker.module.css';

interface ImagePickerProps {
  image: ImageValue;
  name: string;
  hasUpload: boolean;
  extracting: boolean;
  processing: boolean;
  message: string | null;
  onFile: (file: File) => void;
  onLink: (link: string) => Promise<boolean>;
  onRemoveUpload: () => void;
}

const PASTE_SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent) ? 'Cmd+V' : 'Ctrl+V';

function firstFile(event: DragEvent): File | null {
  return event.dataTransfer.files?.[0] ?? null;
}

export function ImagePicker({
  image,
  name,
  hasUpload,
  extracting,
  processing,
  message,
  onFile,
  onLink,
  onRemoveUpload,
}: ImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [link, setLink] = useState('');
  const busy = extracting || processing;

  const chooseFile = () => fileRef.current?.click();

  const submitLink = async () => {
    if (!link.trim()) return;
    if (await onLink(link)) setLink('');
  };

  return (
    <div className={styles.picker}>
      <div
        className={cx(styles.drop, dragging && styles.dragging)}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = firstFile(event);
          if (file) onFile(file);
        }}
      >
        {image ? (
          <ProductImage image={image} name={name || 'Imagem do produto'} variant="preview" />
        ) : (
          <div className={styles.empty}>
            <p className={styles.hint}>Arraste uma imagem aqui ou cole com {PASTE_SHORTCUT}</p>
            <TextButton onClick={chooseFile}>Escolher arquivo</TextButton>
          </div>
        )}
        {busy ? (
          <div className={styles.loading} aria-live="polite">
            <span>{extracting ? 'Buscando foto…' : 'Processando imagem…'}</span>
          </div>
        ) : null}
      </div>

      {message ? (
        <p className={styles.message} aria-live="polite">
          {message}
        </p>
      ) : null}

      {image ? (
        <div className={styles.controls}>
          <TextButton onClick={chooseFile}>Trocar imagem</TextButton>
          {hasUpload ? (
            <TextButton tone="danger" onClick={onRemoveUpload}>
              Remover
            </TextButton>
          ) : null}
        </div>
      ) : null}

      <div className={styles.linkRow}>
        <label className="visually-hidden" htmlFor="image-link">
          Link de uma imagem
        </label>
        <input
          id="image-link"
          className={styles.linkInput}
          type="url"
          inputMode="url"
          placeholder="Ou cole o link de uma imagem"
          value={link}
          autoComplete="off"
          onChange={(event) => setLink(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              void submitLink();
            }
          }}
        />
        <TextButton onClick={() => void submitLink()} disabled={!link.trim() || busy}>
          Usar
        </TextButton>
      </div>

      <input
        ref={fileRef}
        className="visually-hidden"
        type="file"
        accept={SUPPORTED_UPLOAD_TYPES.join(',')}
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </div>
  );
}
