import { useState } from 'react';
import type { SignInResult } from '../../hooks/useAuth';
import { AuthLayout } from '../AuthLayout/AuthLayout';
import { ConfirmationSent } from '../ConfirmationSent/ConfirmationSent';
import { ForgotPasswordForm } from '../ForgotPasswordForm/ForgotPasswordForm';
import { LoginForm } from '../LoginForm/LoginForm';
import { SignUpForm } from '../SignUpForm/SignUpForm';

type Mode = { kind: 'login' } | { kind: 'forgot' } | { kind: 'signup' } | { kind: 'sent'; email: string };

interface AuthScreenProps {
  notice: string | null;
  onSignIn: (email: string, password: string) => Promise<SignInResult>;
  onSignUp: (email: string, password: string) => Promise<string | null>;
  onResendConfirmation: (email: string) => Promise<string | null>;
  onSendReset: (email: string) => Promise<string | null>;
}

export function AuthScreen({ notice, onSignIn, onSignUp, onResendConfirmation, onSendReset }: AuthScreenProps) {
  const [mode, setMode] = useState<Mode>({ kind: 'login' });
  const backToLogin = () => setMode({ kind: 'login' });

  switch (mode.kind) {
    case 'forgot':
      return (
        <AuthLayout title="Esqueci minha senha">
          <ForgotPasswordForm onSendReset={onSendReset} onBack={backToLogin} />
        </AuthLayout>
      );
    case 'signup':
      return (
        <AuthLayout title="Criar conta">
          <SignUpForm
            onSignUp={onSignUp}
            onSent={(email) => setMode({ kind: 'sent', email })}
            onBack={backToLogin}
          />
        </AuthLayout>
      );
    case 'sent':
      return (
        <AuthLayout title="Confirme seu e-mail">
          <ConfirmationSent email={mode.email} onResend={onResendConfirmation} onBack={backToLogin} />
        </AuthLayout>
      );
    case 'login':
      return (
        <AuthLayout title="Entrar">
          <LoginForm
            notice={notice}
            onSignIn={onSignIn}
            onResendConfirmation={onResendConfirmation}
            onForgotPassword={() => setMode({ kind: 'forgot' })}
            onCreateAccount={() => setMode({ kind: 'signup' })}
          />
        </AuthLayout>
      );
  }
}
