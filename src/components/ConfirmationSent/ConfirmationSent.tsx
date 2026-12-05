import { useState } from 'react';
import { useCooldown } from '../../hooks/useCooldown';
import formStyles from '../AuthLayout/AuthForm.module.css';
import { TextButton } from '../TextButton/TextButton';

const RESEND_COOLDOWN_SECONDS = 60;

interface ConfirmationSentProps {
  email: string;
  onResend: (email: string) => Promise<string | null>;
  onBack: () => void;
}

export function ConfirmationSent({ email, onResend, onBack }: ConfirmationSentProps) {
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, true);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setBusy(true);
    const message = await onResend(email);
    setBusy(false);
    if (message) {
      setFeedback({ text: message, error: true });
      return;
    }
    setFeedback({ text: 'Enviamos um novo link.', error: false });
    cooldown.start();
  };

  return (
    <div className={formStyles.form}>
      <p className={formStyles.info} role="status">
        Quase lá! Enviamos um link de confirmação para <strong>{email}</strong>. Abra o e-mail para ativar sua conta.
      </p>
      {feedback ? (
        <p className={feedback.error ? formStyles.error : formStyles.note} role={feedback.error ? 'alert' : 'status'}>
          {feedback.text}
        </p>
      ) : null}
      <div className={formStyles.links}>
        <TextButton onClick={() => void resend()} disabled={busy || cooldown.remaining > 0}>
          {cooldown.remaining > 0 ? `Reenviar em ${cooldown.remaining} segundos` : 'Reenviar e-mail'}
        </TextButton>
        <TextButton tone="muted" onClick={onBack}>
          Voltar para o login
        </TextButton>
      </div>
    </div>
  );
}
