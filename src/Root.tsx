import { useCallback, useState } from 'react';
import { App } from './App';
import { AuthScreen } from './components/AuthScreen/AuthScreen';
import { NewPasswordScreen } from './components/NewPasswordScreen/NewPasswordScreen';
import { SetupNotice } from './components/SetupNotice/SetupNotice';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { deleteAccountData } from './lib/productRepository';
import { isSupabaseConfigured } from './lib/supabase';
import type { Product } from './types/product';

function AuthenticatedRoot() {
  const { theme, setTheme } = useTheme();
  const auth = useAuth();
  const [notice, setNotice] = useState<string | null>(null);
  const { signOutLocally } = auth;

  const deleteAccount = useCallback(
    async (products: Product[]) => {
      await deleteAccountData(products);
      await signOutLocally();
      setNotice('Sua conta foi excluída.');
    },
    [signOutLocally],
  );

  if (!auth.ready) return null;
  if (auth.recovering) return <NewPasswordScreen onSave={auth.updatePassword} />;
  if (!auth.session) {
    return (
      <AuthScreen
        notice={notice}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        onResendConfirmation={auth.resendConfirmation}
        onSendReset={auth.sendPasswordReset}
      />
    );
  }
  return (
    <App
      key={auth.session.user.id}
      theme={theme}
      onThemeChange={setTheme}
      onSignOut={() => {
        setNotice(null);
        void auth.signOut();
      }}
      onDeleteAccount={deleteAccount}
    />
  );
}

export function Root() {
  return isSupabaseConfigured ? <AuthenticatedRoot /> : <SetupNotice />;
}
