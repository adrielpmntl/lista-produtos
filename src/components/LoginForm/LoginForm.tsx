import { useState, type FormEvent } from 'react';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { Button } from '../Button/Button';
import { TextButton } from '../TextButton/TextButton';
import { TextField } from '../TextField/TextField';

interface LoginFormProps {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onForgotPassword: () => void;
}

export function LoginForm({ onSignIn, onForgotPassword }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e sua senha.');
      return;
    }
    setBusy(true);
    setError(null);
    const message = await onSignIn(email, password);
    setBusy(false);
    if (message) setError(message);
  };

  return (
    <form className={formStyles.form} onSubmit={(event) => void submit(event)} noValidate>
      <TextField
        id="login-email"
        label="E-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        autoFocus
      />
      <TextField
        id="login-password"
        label="Senha"
        type="password"
        autoComplete="current-password"
        value={password}
        onValueChange={setPassword}
      />
      {error ? (
        <p className={formStyles.error} role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" fullWidth disabled={busy}>
        {busy ? 'Entrando…' : 'Entrar'}
      </Button>
      <div className={formStyles.links}>
        <TextButton tone="muted" onClick={onForgotPassword}>
          Esqueci minha senha
        </TextButton>
      </div>
    </form>
  );
}
