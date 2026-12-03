import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import type { SupabaseConfig } from './auth.js';
import { handleExtractRequest, handleImageRequest } from './handlers.js';

type Handler = (request: Request, config: SupabaseConfig | null) => Promise<Response>;

function toRequest(request: IncomingMessage & { originalUrl?: string }): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') headers.set(name, value);
    else if (Array.isArray(value)) headers.set(name, value.join(', '));
  }
  return new Request(`http://localhost${request.originalUrl ?? request.url ?? '/'}`, { headers });
}

async function sendResponse(response: Response, target: ServerResponse): Promise<void> {
  target.statusCode = response.status;
  response.headers.forEach((value, name) => target.setHeader(name, value));
  target.end(Buffer.from(await response.arrayBuffer()));
}

function adapt(handler: Handler, config: SupabaseConfig | null): Connect.NextHandleFunction {
  return (request, response) => {
    void handler(toRequest(request), config).then((result) => sendResponse(result, response));
  };
}

function registerRoutes(middlewares: Connect.Server, config: SupabaseConfig | null): void {
  middlewares.use('/api/extract', adapt(handleExtractRequest, config));
  middlewares.use('/api/image', adapt(handleImageRequest, config));
}

export function extractPlugin(config: SupabaseConfig | null): Plugin {
  return {
    name: 'vitrine-extract',
    configureServer(server) {
      registerRoutes(server.middlewares, config);
    },
    configurePreviewServer(server) {
      registerRoutes(server.middlewares, config);
    },
  };
}
