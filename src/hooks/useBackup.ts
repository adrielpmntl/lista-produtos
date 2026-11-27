import { useCallback, useState } from 'react';
import { backupFileName, createBackup, downloadBlob, readBackup } from '../lib/backup';
import type { ImportMode, Product } from '../types/product';

export type BackupDialog =
  | { kind: 'choose'; products: Product[] }
  | { kind: 'error'; message: string };

export function useBackup(
  products: Product[],
  importProducts: (incoming: Product[], mode: ImportMode) => Promise<void>,
) {
  const [dialog, setDialog] = useState<BackupDialog | null>(null);

  const exportBackup = useCallback(async () => {
    try {
      downloadBlob(await createBackup(products), backupFileName());
    } catch {
      setDialog({ kind: 'error', message: 'Não conseguimos gerar o arquivo de backup. Tente novamente.' });
    }
  }, [products]);

  const importFile = useCallback(
    async (file: File) => {
      let incoming: Product[];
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
        await importProducts(incoming, 'replace');
        return;
      }
      setDialog({ kind: 'choose', products: incoming });
    },
    [products.length, importProducts],
  );

  const confirmImport = useCallback(
    async (mode: ImportMode) => {
      if (dialog?.kind !== 'choose') return;
      const incoming = dialog.products;
      setDialog(null);
      await importProducts(incoming, mode);
    },
    [dialog, importProducts],
  );

  const closeDialog = useCallback(() => setDialog(null), []);

  return { dialog, exportBackup, importFile, confirmImport, closeDialog };
}
