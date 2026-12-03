import { useState } from 'react';
import { AuthLayout } from '../AuthLayout/AuthLayout';
import { ForgotPasswordForm } from '../ForgotPasswordForm/ForgotPasswordForm';
import { LoginForm } from '../LoginForm/LoginForm';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSendReset: (email: string) => Promise<string | null>;
}

export function AuthScreen({ onSignIn, onSendReset }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');

  if (mode === 'forgot') {
    return (
      <AuthLayout title="Esqueci minha senha">
        <ForgotPasswordForm onSendReset={onSendReset} onBack={() => setMode('login')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Entrar">
      <LoginForm onSignIn={onSignIn} onForgotPassword={() => setMode('forgot')} />
    </AuthLayout>
  );
}
