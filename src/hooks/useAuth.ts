import type { AuthError, Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { clearImageCache } from '../lib/imageCache';
import { getSupabase } from '../lib/supabase';

export const MIN_PASSWORD_LENGTH = 6;

export interface SignInResult {
  error: string | null;
  needsConfirmation: boolean;
}

function describeAuthError(error: AuthError): string {
  if (error.status !== undefined && error.status >= 500) {
    return 'O Supabase não respondeu. Se o projeto estiver pausado, reative-o no painel do Supabase e tente de novo.';
  }
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return 'Sem conexão. Verifique sua internet e tente de novo.';
  }
  switch (error.code) {
    case 'invalid_credentials':
      return 'E-mail ou senha incorretos.';
    case 'email_not_confirmed':
      return 'Confirme seu e-mail pelo link que enviamos antes de entrar.';
    case 'signup_disabled':
      return 'O cadastro de novas contas está desativado no momento.';
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Esse e-mail não parece válido.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    case 'weak_password':
      return `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    case 'same_password':
      return 'A nova senha precisa ser diferente da atual.';
  }
  if (error.status === 401 || error.status === 403) {
    return 'O site não conseguiu se conectar ao Supabase: confira a variável VITE_SUPABASE_PUBLISHABLE_KEY (use a Publishable key ou a anon key, nunca a secret key).';
  }
  if (error.status === 404) {
    return 'O site não encontrou o Supabase: confira a variável VITE_SUPABASE_URL (deve ser a Project URL, como https://abcd1234.supabase.co).';
  }
  return `Algo deu errado. Tente de novo. (Detalhe: ${error.status ?? '-'} ${error.code ?? error.message})`;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    const client = getSupabase();
    let active = true;
    void client.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });
    const { data } = client.auth.onAuthStateChange((event, next) => {
      setSession(next);
      setReady(true);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (event === 'SIGNED_OUT') {
        setRecovering(false);
        clearImageCache();
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    return {
      error: error ? describeAuthError(error) : null,
      needsConfirmation: error?.code === 'email_not_confirmed',
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<string | null> => {
    const { error } = await getSupabase().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (!error || error.code === 'user_already_exists' || error.code === 'email_exists') return null;
    return describeAuthError(error);
  }, []);

  const resendConfirmation = useCallback(async (email: string): Promise<string | null> => {
    const { error } = await getSupabase().auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    return error ? describeAuthError(error) : null;
  }, []);

  const sendPasswordReset = useCallback(async (email: string): Promise<string | null> => {
    const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    return error ? describeAuthError(error) : null;
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<string | null> => {
    const { error } = await getSupabase().auth.updateUser({ password });
    if (error) return describeAuthError(error);
    setRecovering(false);
    return null;
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
  }, []);

  const signOutLocally = useCallback(async () => {
    await getSupabase().auth.signOut({ scope: 'local' });
  }, []);

  return {
    session,
    ready,
    recovering,
    signIn,
    signUp,
    resendConfirmation,
    sendPasswordReset,
    updatePassword,
    signOut,
    signOutLocally,
  };
}
