import { useEffect } from 'react';
import { useProductForm } from '../../hooks/useProductForm';
import type { Product, ProductInput } from '../../types/product';
import { Button } from '../Button/Button';
import { ImagePicker } from '../ImagePicker/ImagePicker';
import { PriceInput } from '../PriceInput/PriceInput';
import { PriorityPicker } from '../PriorityPicker/PriorityPicker';
import { TextButton } from '../TextButton/TextButton';
import { TextField } from '../TextField/TextField';
import styles from './ProductForm.module.css';

export const PRODUCT_FORM_TITLE_ID = 'product-form-title';

interface ProductFormProps {
  product: Product | null;
  products: Product[];
  onSubmit: (input: ProductInput) => Promise<void>;
  onCancel: () => void;
  onViewProduct: (id: string) => void;
}

function imageFromClipboard(event: ClipboardEvent): File | null {
  const items = event.clipboardData?.items;
  if (!items) return null;
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) return item.getAsFile();
  }
  return null;
}

export function ProductForm({ product, products, onSubmit, onCancel, onViewProduct }: ProductFormProps) {
  const form = useProductForm({ product, products, onSubmit });
  const { uploadFile } = form;
  const busy = form.isExtracting || form.imageBusy || form.submitting;

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const file = imageFromClipboard(event);
      if (!file) return;
      event.preventDefault();
      void uploadFile(file);
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [uploadFile]);

  const urlHint = form.isExtracting ? (
    <p className={styles.status}>
      <span className={styles.pulse} aria-hidden="true" />
      Buscando foto e preço…
    </p>
  ) : form.duplicate ? (
    <p className={styles.notice}>
      Este produto já está na sua vitrine.{' '}
      <TextButton className={styles.inlineLink} onClick={() => onViewProduct(form.duplicate!.id)}>
        Ver
      </TextButton>
    </p>
  ) : null;

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
    >
      <h2 id={PRODUCT_FORM_TITLE_ID} className={styles.title}>
        {product ? 'Editar produto' : 'Adicionar produto'}
      </h2>

      <div className={styles.layout}>
        <ImagePicker
          image={form.image}
          name={form.name}
          hasUpload={form.imageUpload !== null}
          extracting={form.isExtracting}
          processing={form.imageBusy}
          message={form.imageMessage}
          onFile={(file) => void form.uploadFile(file)}
          onLink={form.uploadFromLink}
          onRemoveUpload={form.removeUpload}
        />

        <div className={styles.fields}>
          <TextField
            id="product-url"
            label="Link do produto (opcional)"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://"
            value={form.url}
            onValueChange={form.changeUrl}
            message={form.errors.url}
            hint={urlHint}
            data-autofocus={product ? undefined : true}
          />
          <TextField
            id="product-name"
            label="Nome"
            autoComplete="off"
            placeholder="Como você quer chamar este produto"
            value={form.name}
            onValueChange={form.changeName}
            message={form.errors.name}
          />
          <PriceInput
            id="product-price"
            label="Preço"
            placeholder="R$ 0,00"
            value={form.price}
            onChange={form.changePrice}
            message={form.priceMessage}
          />
          <PriorityPicker id="form-priority" value={form.priority} onChange={form.changePriority} />

          {form.submitError ? (
            <p className={styles.submitError} role="alert">
              {form.submitError}
            </p>
          ) : null}
          <div className={styles.actions}>
            <TextButton onClick={onCancel}>Cancelar</TextButton>
            <Button type="submit" disabled={busy}>
              {form.isExtracting ? 'Buscando dados…' : 'Salvar'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
