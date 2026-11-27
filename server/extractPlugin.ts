import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { extractProduct } from './extractProduct.ts';
import { fetchImage } from './fetchImage.ts';
import { closeBrowser } from './renderPage.ts';

function readHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function queryOf(request: IncomingMessage): URLSearchParams {
  return new URL(request.url ?? '/', 'http://localhost').searchParams;
}

function sendJson(response: ServerResponse, status: number, payload: unknown): void {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(payload));
}

const handleExtract: Connect.NextHandleFunction = async (request, response) => {
  const url = readHttpUrl(queryOf(request).get('url'));
  if (!url) {
    sendJson(response, 400, { error: 'invalid_url' });
    return;
  }
  try {
    sendJson(response, 200, await extractProduct(url));
  } catch {
    sendJson(response, 502, { error: 'unreachable' });
  }
};

const handleImage: Connect.NextHandleFunction = async (request, response) => {
  const query = queryOf(request);
  const url = readHttpUrl(query.get('url'));
  if (!url) {
    sendJson(response, 400, { error: 'invalid_url' });
    return;
  }
  try {
    const image = await fetchImage(url, readHttpUrl(query.get('referer')));
    response.statusCode = 200;
    response.setHeader('Content-Type', image.contentType);
    response.setHeader('Cache-Control', 'no-store');
    response.end(image.body);
  } catch {
    sendJson(response, 502, { error: 'unreachable' });
  }
};

function registerRoutes(middlewares: Connect.Server): void {
  middlewares.use('/api/extract', handleExtract);
  middlewares.use('/api/image', handleImage);
}

export function extractPlugin(): Plugin {
  return {
    name: 'vitrine-extract',
    configureServer(server) {
      registerRoutes(server.middlewares);
      server.httpServer?.on('close', () => {
        void closeBrowser();
      });
    },
    configurePreviewServer(server) {
      registerRoutes(server.middlewares);
      server.httpServer?.on('close', () => {
        void closeBrowser();
      });
    },
  };
}
