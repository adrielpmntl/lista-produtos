import { useState, type FormEvent } from 'react';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { Button } from '../Button/Button';
import { TextButton } from '../TextButton/TextButton';
import { TextField } from '../TextField/TextField';

interface ForgotPasswordFormProps {
  onSendReset: (email: string) => Promise<string | null>;
  onBack: () => void;
}

export function ForgotPasswordForm({ onSendReset, onBack }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Informe seu e-mail.');
      return;
    }
    setBusy(true);
    setError(null);
    const message = await onSendReset(email);
    setBusy(false);
    if (message) setError(message);
    else setSent(true);
  };

  if (sent) {
    return (
      <div className={formStyles.form}>
        <p className={formStyles.info} role="status">
          Se este e-mail tiver uma conta, você vai receber um link para criar uma senha nova.
        </p>
        <div className={formStyles.links}>
          <TextButton onClick={onBack}>Voltar para o login</TextButton>
        </div>
      </div>
    );
  }

  return (
    <form className={formStyles.form} onSubmit={(event) => void submit(event)} noValidate>
      <p className={formStyles.info}>Informe seu e-mail e enviaremos um link para criar uma senha nova.</p>
      <TextField
        id="forgot-email"
        label="E-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        autoFocus
      />
      {error ? (
        <p className={formStyles.error} role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" fullWidth disabled={busy}>
        {busy ? 'Enviando…' : 'Enviar link'}
      </Button>
      <div className={formStyles.links}>
        <TextButton tone="muted" onClick={onBack}>
          Voltar para o login
        </TextButton>
      </div>
    </form>
  );
}
