import { readSupabaseConfig } from '../server/auth.js';
import { handleImageRequest } from '../server/handlers.js';

export function GET(request: Request): Promise<Response> {
  return handleImageRequest(request, readSupabaseConfig(process.env));
}
