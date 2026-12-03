import { useCallback, useState } from 'react';
import { backupFileName, createBackup, downloadBlob, readBackup } from '../lib/backup';
import type { ImportedProduct, ImportMode, Product } from '../types/product';

export type BackupDialog =
  | { kind: 'choose'; products: ImportedProduct[] }
  | { kind: 'working'; message: string }
  | { kind: 'error'; message: string };

const IMPORT_FAILED = 'Não foi possível importar. Verifique sua conexão e tente de novo.';

export function useBackup(
  products: Product[],
  importProducts: (incoming: ImportedProduct[], mode: ImportMode) => Promise<void>,
) {
  const [dialog, setDialog] = useState<BackupDialog | null>(null);

  const runImport = useCallback(
    async (incoming: ImportedProduct[], mode: ImportMode) => {
      setDialog({
        kind: 'working',
        message: `Importando ${incoming.length} ${incoming.length === 1 ? 'produto' : 'produtos'}…`,
      });
      try {
        await importProducts(incoming, mode);
        setDialog(null);
      } catch {
        setDialog({ kind: 'error', message: IMPORT_FAILED });
      }
    },
    [importProducts],
  );

  const exportBackup = useCallback(async () => {
    setDialog({ kind: 'working', message: 'Preparando o backup…' });
    try {
      downloadBlob(await createBackup(products), backupFileName());
      setDialog(null);
    } catch {
      setDialog({ kind: 'error', message: 'Não conseguimos gerar o arquivo de backup. Tente novamente.' });
    }
  }, [products]);

  const importFile = useCallback(
    async (file: File) => {
      let incoming: ImportedProduct[];
      try {
        incoming = await readBackup(file);
      } catch {
        setDialog({ kind: 'error', message: 'Este arquivo não é um backup válido da Vitrine.' });
        return;
      }
      if (incoming.length === 0) {
        setDialog({ kind: 'error', message: 'Este backup não tem nenhum produto.' });
        return;
      }
      if (products.length === 0) {
        await runImport(incoming, 'replace');
        return;
      }
      setDialog({ kind: 'choose', products: incoming });
    },
    [products.length, runImport],
  );

  const confirmImport = useCallback(
    async (mode: ImportMode) => {
      if (dialog?.kind !== 'choose') return;
      await runImport(dialog.products, mode);
    },
    [dialog, runImport],
  );

  const closeDialog = useCallback(() => {
    setDialog((current) => (current?.kind === 'working' ? current : null));
  }, []);

  return { dialog, exportBackup, importFile, confirmImport, closeDialog };
}
