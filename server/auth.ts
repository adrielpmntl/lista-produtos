export interface SupabaseConfig {
  url: string;
  key: string;
}

const AUTH_TIMEOUT_MS = 8000;

export function readSupabaseConfig(env: Record<string, string | undefined>): SupabaseConfig | null {
  const url = env.VITE_SUPABASE_URL?.trim()
    .replace(/\/+$/, '')
    .replace(/\/(rest|auth|storage)\/v1$/, '');
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  return url && key ? { url, key } : null;
}

export async function isAuthorized(request: Request, config: SupabaseConfig): Promise<boolean> {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return false;
  try {
    const response = await fetch(`${config.url}/auth/v1/user`, {
      headers: { Authorization: header, apikey: config.key },
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}
