import { useState, type FormEvent } from 'react';
import { MIN_PASSWORD_LENGTH } from '../../hooks/useAuth';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { AuthLayout } from '../AuthLayout/AuthLayout';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';

interface NewPasswordScreenProps {
  onSave: (password: string) => Promise<string | null>;
}

export function NewPasswordScreen({ onSave }: NewPasswordScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }
    if (password !== confirmation) {
      setError('As senhas não são iguais.');
      return;
    }
    setBusy(true);
    setError(null);
    const message = await onSave(password);
    setBusy(false);
    if (message) setError(message);
  };

  return (
    <AuthLayout title="Nova senha">
      <form className={formStyles.form} onSubmit={(event) => void submit(event)} noValidate>
        <TextField
          id="new-password"
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          value={password}
          onValueChange={setPassword}
          autoFocus
        />
        <TextField
          id="new-password-confirmation"
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          value={confirmation}
          onValueChange={setConfirmation}
        />
        {error ? (
          <p className={formStyles.error} role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" fullWidth disabled={busy}>
          {busy ? 'Salvando…' : 'Salvar'}
        </Button>
      </form>
    </AuthLayout>
  );
}
