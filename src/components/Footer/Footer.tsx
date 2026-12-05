import { useRef } from 'react';
import type { Theme } from '../../hooks/useTheme';
import { TextButton } from '../TextButton/TextButton';
import styles from './Footer.module.css';

interface FooterProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

export function Footer({ theme, onThemeChange, onExport, onImportFile, onSignOut, onDeleteAccount }: FooterProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <footer className={styles.footer}>
      <div className={styles.links}>
        <TextButton tone="muted" onClick={onExport}>
          Exportar backup
        </TextButton>
        <span className={styles.separator} aria-hidden="true" />
        <TextButton tone="muted" onClick={() => fileRef.current?.click()}>
          Importar backup
        </TextButton>
        <input
          ref={fileRef}
          className="visually-hidden"
          type="file"
          accept="application/json,.json"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) onImportFile(file);
          }}
        />
        <span className={styles.separator} aria-hidden="true" />
        <div className={styles.theme} role="group" aria-label="Tema">
          <span className={styles.themeLabel}>Tema:</span>
          <TextButton
            tone="muted"
            active={theme === 'light'}
            aria-pressed={theme === 'light'}
            onClick={() => onThemeChange('light')}
          >
            Claro
          </TextButton>
          <span className={styles.slash} aria-hidden="true">
            /
          </span>
          <TextButton
            tone="muted"
            active={theme === 'dark'}
            aria-pressed={theme === 'dark'}
            onClick={() => onThemeChange('dark')}
          >
            Escuro
          </TextButton>
        </div>
        <span className={styles.separator} aria-hidden="true" />
        <TextButton tone="muted" onClick={onSignOut}>
          Sair
        </TextButton>
        <span className={styles.separator} aria-hidden="true" />
        <TextButton tone="muted" onClick={onDeleteAccount}>
          Excluir conta
        </TextButton>
      </div>
    </footer>
  );
}
