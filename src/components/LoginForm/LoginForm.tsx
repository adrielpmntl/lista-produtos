import { useState, type FormEvent } from 'react';
import type { SignInResult } from '../../hooks/useAuth';
import { useCooldown } from '../../hooks/useCooldown';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { Button } from '../Button/Button';
import { TextButton } from '../TextButton/TextButton';
import { TextField } from '../TextField/TextField';

const RESEND_COOLDOWN_SECONDS = 60;

interface LoginFormProps {
  notice: string | null;
  onSignIn: (email: string, password: string) => Promise<SignInResult>;
  onResendConfirmation: (email: string) => Promise<string | null>;
  onForgotPassword: () => void;
  onCreateAccount: () => void;
}

export function LoginForm({
  notice,
  onSignIn,
  onResendConfirmation,
  onForgotPassword,
  onCreateAccount,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e sua senha.');
      setNeedsConfirmation(false);
      return;
    }
    setBusy(true);
    setError(null);
    setResendFeedback(null);
    const result = await onSignIn(email, password);
    setBusy(false);
    setError(result.error);
    setNeedsConfirmation(result.needsConfirmation);
  };

  const resend = async () => {
    const message = await onResendConfirmation(email);
    setResendFeedback(message ?? `Enviamos um novo link para ${email.trim()}.`);
    if (!message) cooldown.start();
  };

  return (
    <form className={formStyles.form} onSubmit={(event) => void submit(event)} noValidate>
      {notice ? (
        <p className={formStyles.info} role="status">
          {notice}
        </p>
      ) : null}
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
        <div className={formStyles.inline}>
          <p className={formStyles.error} role="alert">
            {error}
          </p>
          {needsConfirmation ? (
            <TextButton onClick={() => void resend()} disabled={cooldown.remaining > 0}>
              {cooldown.remaining > 0 ? `Reenviar em ${cooldown.remaining} segundos` : 'Reenviar e-mail'}
            </TextButton>
          ) : null}
          {resendFeedback ? <p className={formStyles.note}>{resendFeedback}</p> : null}
        </div>
      ) : null}
      <Button type="submit" fullWidth disabled={busy}>
        {busy ? 'Entrando…' : 'Entrar'}
      </Button>
      <div className={formStyles.links}>
        <TextButton tone="muted" onClick={onForgotPassword}>
          Esqueci minha senha
        </TextButton>
        <TextButton onClick={onCreateAccount}>Criar conta</TextButton>
      </div>
    </form>
  );
}
