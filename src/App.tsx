import { Plus } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Button } from './components/Button/Button';
import { DialogContent } from './components/DialogContent/DialogContent';
import { EmptyState } from './components/EmptyState/EmptyState';
import { Footer } from './components/Footer/Footer';
import { Gallery } from './components/Gallery/Gallery';
import { Header } from './components/Header/Header';
import { Modal } from './components/Modal/Modal';
import { PageTitle } from './components/PageTitle/PageTitle';
import { PRODUCT_DETAIL_TITLE_ID, ProductDetail } from './components/ProductDetail/ProductDetail';
import { PRODUCT_FORM_TITLE_ID, ProductForm } from './components/ProductForm/ProductForm';
import { PURCHASES_TITLE_ID, PurchasesPanel } from './components/PurchasesPanel/PurchasesPanel';
import { TextButton } from './components/TextButton/TextButton';
import { Toast } from './components/Toast/Toast';
import { MOBILE_QUERY, useMediaQuery } from './hooks/useMediaQuery';
import { useProductFilters } from './hooks/useProductFilters';
import { useProducts } from './hooks/useProducts';
import { useBackup } from './hooks/useBackup';
import { useScrollToTopOnChange } from './hooks/useScrollToTopOnChange';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import type { Product, ProductInput } from './types/product';
import styles from './App.module.css';

const DELETE_TITLE_ID = 'delete-title';
const IMPORT_TITLE_ID = 'import-title';

interface FormState {
  open: boolean;
  productId: string | null;
  session: number;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function App() {
  const { theme, setTheme } = useTheme();
  const compact = useMediaQuery(MOBILE_QUERY);
  const {
    products,
    loaded,
    addProduct,
    updateProduct,
    setPriority,
    setPurchasedAt,
    removeProduct,
    importProducts,
  } = useProducts();
  const wishlist = useMemo(() => products.filter((product) => product.purchasedAt === null), [products]);
  const filters = useProductFilters(wishlist);
  const { toast, showToast, dismissToast } = useToast();
  const backup = useBackup(products, importProducts);
  const mainRef = useRef<HTMLElement>(null);
  useScrollToTopOnChange(filters.transitionKey, mainRef);

  const [form, setForm] = useState<FormState>({ open: false, productId: null, session: 0 });
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [purchasesOpen, setPurchasesOpen] = useState(false);

  const editingProduct = useMemo(
    () => products.find((product) => product.id === form.productId) ?? null,
    [products, form.productId],
  );
  const detailProduct = useMemo(
    () => products.find((product) => product.id === detailId) ?? null,
    [products, detailId],
  );
  const deletingProduct = useMemo(
    () => products.find((product) => product.id === deleteId) ?? null,
    [products, deleteId],
  );

  const openAdd = useCallback(() => {
    setForm((current) => ({ open: true, productId: null, session: current.session + 1 }));
  }, []);

  const openEdit = useCallback((id: string) => {
    setDetailId(null);
    setForm((current) => ({ open: true, productId: id, session: current.session + 1 }));
  }, []);

  const closeForm = useCallback(() => {
    setForm((current) => ({ ...current, open: false }));
  }, []);

  const submitForm = useCallback(
    async (input: ProductInput) => {
      if (editingProduct) await updateProduct(editingProduct, input);
      else await addProduct(input);
      closeForm();
    },
    [editingProduct, updateProduct, addProduct, closeForm],
  );

  const viewFromForm = useCallback(
    (id: string) => {
      closeForm();
      setDetailId(id);
    },
    [closeForm],
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteId) return;
    await removeProduct(deleteId);
    setDeleteId(null);
    setDetailId(null);
  }, [deleteId, removeProduct]);

  const togglePurchased = useCallback(
    async (product: Product) => {
      const previous = product.purchasedAt;
      await setPurchasedAt(product.id, previous === null ? Date.now() : null);
      setDetailId(null);
      showToast({
        message: previous === null ? `${product.name} foi para Compras` : `${product.name} voltou para a vitrine`,
        actionLabel: 'Desfazer',
        onAction: () => void setPurchasedAt(product.id, previous),
      });
    },
    [setPurchasedAt, showToast],
  );

  const filterPanel = {
    sort: filters.sort,
    onSortChange: filters.setSort,
    minPrice: filters.minPrice,
    onMinPriceChange: filters.setMinPrice,
    maxPrice: filters.maxPrice,
    onMaxPriceChange: filters.setMaxPrice,
    priorities: filters.priorities,
    onTogglePriority: filters.togglePriority,
    onClear: filters.clearFilters,
  };

  let content = null;
  if (loaded && products.length === 0) {
    content = (
      <EmptyState
        message="Sua vitrine ainda está vazia."
        action={
          <Button onClick={openAdd}>
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            Adicionar produto
          </Button>
        }
      />
    );
  } else if (loaded && wishlist.length === 0) {
    content = (
      <EmptyState
        message="Você já comprou tudo da sua vitrine."
        action={
          <Button onClick={openAdd}>
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            Adicionar produto
          </Button>
        }
      />
    );
  } else if (loaded && filters.visibleProducts.length === 0) {
    content = (
      <EmptyState
        message="Nenhum produto encontrado."
        action={<TextButton onClick={filters.clearAll}>Limpar busca e filtros</TextButton>}
      />
    );
  } else if (loaded) {
    content = (
      <Gallery products={filters.visibleProducts} transitionKey={filters.transitionKey} onOpen={setDetailId} />
    );
  }

  const importDialog = backup.dialog;

  return (
    <>
      <Header
        compact={compact}
        query={filters.query}
        onQueryChange={filters.setQuery}
        filters={filterPanel}
        filterActive={filters.hasActiveFilter}
        onAdd={openAdd}
        onOpenPurchases={() => setPurchasesOpen(true)}
      />

      <main ref={mainRef} className={styles.main}>
        <PageTitle
          total={wishlist.length}
          visible={filters.visibleProducts.length}
          visibleTotalPrice={filters.visibleTotalPrice}
          filtering={filters.isFiltering}
        />
        {content}
      </main>

      <Footer
        theme={theme}
        onThemeChange={setTheme}
        onExport={backup.exportBackup}
        onImportFile={backup.importFile}
      />

      <Modal open={form.open} onClose={closeForm} labelledBy={PRODUCT_FORM_TITLE_ID} size="form">
        <ProductForm
          key={form.session}
          product={editingProduct}
          products={products}
          onSubmit={submitForm}
          onCancel={closeForm}
          onViewProduct={viewFromForm}
        />
      </Modal>

      <Modal
        open={purchasesOpen}
        onClose={() => setPurchasesOpen(false)}
        labelledBy={PURCHASES_TITLE_ID}
        size="side"
      >
        <PurchasesPanel products={products} onOpenProduct={setDetailId} />
      </Modal>

      <Modal
        open={detailProduct !== null}
        onClose={() => setDetailId(null)}
        labelledBy={PRODUCT_DETAIL_TITLE_ID}
        size="detail"
      >
        {detailProduct ? (
          <ProductDetail
            product={detailProduct}
            onEdit={() => openEdit(detailProduct.id)}
            onDelete={() => setDeleteId(detailProduct.id)}
            onPriorityChange={(priority) => void setPriority(detailProduct.id, priority)}
            onTogglePurchased={() => void togglePurchased(detailProduct)}
          />
        ) : null}
      </Modal>

      <Modal
        open={deletingProduct !== null}
        onClose={() => setDeleteId(null)}
        labelledBy={DELETE_TITLE_ID}
        size="dialog"
      >
        <DialogContent
          titleId={DELETE_TITLE_ID}
          title="Excluir este produto?"
          body={
            <p>
              <strong>{deletingProduct?.name}</strong> será removido da sua vitrine.
            </p>
          }
          cancel={<TextButton onClick={() => setDeleteId(null)}>Cancelar</TextButton>}
          actions={
            <Button variant="danger" size="compact" onClick={() => void confirmDelete()}>
              Excluir
            </Button>
          }
        />
      </Modal>

      <Modal open={importDialog !== null} onClose={backup.closeDialog} labelledBy={IMPORT_TITLE_ID} size="dialog">
        {importDialog?.kind === 'choose' ? (
          <DialogContent
            titleId={IMPORT_TITLE_ID}
            title="Importar backup"
            body={
              <p>
                O arquivo tem <strong>{pluralize(importDialog.products.length, 'produto', 'produtos')}</strong> e sua
                vitrine tem <strong>{pluralize(products.length, 'produto', 'produtos')}</strong>. Substituir apaga os
                produtos atuais. Juntar adiciona os do arquivo sem duplicar.
              </p>
            }
            cancel={<TextButton onClick={backup.closeDialog}>Cancelar</TextButton>}
            actions={
              <>
                <Button variant="danger" size="compact" onClick={() => void backup.confirmImport('replace')}>
                  Substituir
                </Button>
                <Button size="compact" onClick={() => void backup.confirmImport('merge')}>
                  Juntar
                </Button>
              </>
            }
          />
        ) : importDialog?.kind === 'error' ? (
          <DialogContent
            titleId={IMPORT_TITLE_ID}
            title="Não foi possível importar"
            body={<p>{importDialog.message}</p>}
            actions={
              <Button size="compact" onClick={backup.closeDialog}>
                Ok
              </Button>
            }
          />
        ) : null}
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
