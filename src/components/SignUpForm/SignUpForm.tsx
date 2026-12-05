import { useState, type FormEvent } from 'react';
import { MIN_PASSWORD_LENGTH } from '../../hooks/useAuth';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { Button } from '../Button/Button';
import { TextButton } from '../TextButton/TextButton';
import { TextField } from '../TextField/TextField';

interface SignUpFormProps {
  onSignUp: (email: string, password: string) => Promise<string | null>;
  onSent: (email: string) => void;
  onBack: () => void;
}

export function SignUpForm({ onSignUp, onSent, onBack }: SignUpFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Informe seu e-mail.');
      return;
    }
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
    const message = await onSignUp(email, password);
    setBusy(false);
    if (message) setError(message);
    else onSent(email.trim());
  };

  return (
    <form className={formStyles.form} onSubmit={(event) => void submit(event)} noValidate>
      <TextField
        id="signup-email"
        label="E-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        autoFocus
      />
      <TextField
        id="signup-password"
        label="Senha"
        type="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <TextField
        id="signup-password-confirmation"
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        value={confirmation}
        onValueChange={setConfirmation}
      />
      <p className={formStyles.note}>
        Seu e-mail e seus produtos ficam guardados só para você usar a Vitrine. Você pode excluir sua conta quando
        quiser.
      </p>
      {error ? (
        <p className={formStyles.error} role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" fullWidth disabled={busy}>
        {busy ? 'Criando conta…' : 'Criar conta'}
      </Button>
      <div className={formStyles.links}>
        <TextButton tone="muted" onClick={onBack}>
          Já tenho conta · Entrar
        </TextButton>
      </div>
    </form>
  );
}
