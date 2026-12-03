import formStyles from '../AuthLayout/AuthForm.module.css';
import { AuthLayout } from '../AuthLayout/AuthLayout';

export function SetupNotice() {
  return (
    <AuthLayout title="Falta configurar">
      <p className={formStyles.info}>
        Defina as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (no arquivo .env.local ou nas
        configurações da Vercel) e abra o site de novo. O passo a passo está no README.
      </p>
    </AuthLayout>
  );
}
