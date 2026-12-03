import { readSupabaseConfig } from '../server/auth.js';
import { handleExtractRequest } from '../server/handlers.js';

export function GET(request: Request): Promise<Response> {
  return handleExtractRequest(request, readSupabaseConfig(process.env));
}
