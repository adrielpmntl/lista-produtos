export type DataAction = 'load' | 'save' | 'import' | 'delete';

const SETUP_HINT = 'Rode de novo o arquivo supabase/schema.sql no SQL Editor do Supabase e recarregue a página.';

const OFFLINE: Record<DataAction, string> = {
  load: 'Sem conexão. Seus produtos aparecem quando a internet voltar.',
  save: 'Não foi possível salvar. Verifique sua conexão.',
  import: 'Não foi possível importar. Verifique sua conexão e tente de novo.',
  delete: 'Não foi possível excluir a conta. Verifique sua conexão e tente de novo.',
};

const FALLBACK: Record<DataAction, string> = {
  load: 'Não foi possível carregar seus produtos.',
  save: 'Não foi possível salvar.',
  import: 'Não foi possível importar.',
  delete: 'Não foi possível excluir a conta.',
};

interface ErrorShape {
  code?: unknown;
  message?: unknown;
  status?: unknown;
  statusCode?: unknown;
}

function readError(error: unknown): { code: string; message: string; status: number | null } {
  const shape = (typeof error === 'object' && error !== null ? error : {}) as ErrorShape;
  const status = Number(shape.status ?? shape.statusCode);
  return {
    code: typeof shape.code === 'string' ? shape.code : '',
    message: typeof shape.message === 'string' ? shape.message : String(error),
    status: Number.isFinite(status) ? status : null,
  };
}

function isNetworkFailure(error: unknown, message: string): boolean {
  return (
    !navigator.onLine ||
    error instanceof TypeError ||
    /failed to fetch|networkerror|load failed|network request failed/i.test(message)
  );
}

export function describeDataError(error: unknown, action: DataAction): string {
  const { code, message, status } = readError(error);

  if (isNetworkFailure(error, message)) return OFFLINE[action];
  if (code === 'PGRST205' || code === '42P01') {
    return `A tabela de produtos não foi encontrada no Supabase. ${SETUP_HINT}`;
  }
  if (code === 'PGRST202' || code === '42883') {
    return `A função de excluir conta não existe no Supabase. ${SETUP_HINT}`;
  }
  if (code === '42501') {
    return `O Supabase não liberou o acesso à tabela de produtos. ${SETUP_HINT}`;
  }
  if (/bucket not found/i.test(message)) {
    return `O espaço das fotos não foi encontrado no Supabase. ${SETUP_HINT}`;
  }
  if (/row-level security|violates row-level security/i.test(message)) {
    return `As regras de acesso do Supabase bloquearam a operação. ${SETUP_HINT}`;
  }
  if ((status !== null && status >= 500) || /^PGRST00[0-3]$/.test(code)) {
    return 'O Supabase não respondeu. Se o projeto estiver pausado, reative-o no painel do Supabase e tente de novo.';
  }
  const detail = [code, message].filter(Boolean).join(' ');
  return `${FALLBACK[action]} (Detalhe: ${detail || 'erro desconhecido'})`;
}
