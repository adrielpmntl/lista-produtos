import { App } from './App';
import { AuthScreen } from './components/AuthScreen/AuthScreen';
import { NewPasswordScreen } from './components/NewPasswordScreen/NewPasswordScreen';
import { SetupNotice } from './components/SetupNotice/SetupNotice';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { isSupabaseConfigured } from './lib/supabase';

function AuthenticatedRoot() {
  const { theme, setTheme } = useTheme();
  const auth = useAuth();

  if (!auth.ready) return null;
  if (auth.recovering) return <NewPasswordScreen onSave={auth.updatePassword} />;
  if (!auth.session) return <AuthScreen onSignIn={auth.signIn} onSendReset={auth.sendPasswordReset} />;
  return (
    <App
      key={auth.session.user.id}
      theme={theme}
      onThemeChange={setTheme}
      onSignOut={() => void auth.signOut()}
    />
  );
}

export function Root() {
  return isSupabaseConfigured ? <AuthenticatedRoot /> : <SetupNotice />;
}
