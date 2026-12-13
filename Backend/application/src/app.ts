import cors from 'cors';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { Socket } from 'node:net';

export function createApp(
  postgrestUrl = process.env.POSTGREST_URL ?? 'http://localhost:3000',
) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173' }));

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.use(
    '/api',
    createProxyMiddleware({
      target: postgrestUrl,
      changeOrigin: true,
      on: {
        error(error, _request, response) {
          console.error('PostgREST proxy request failed:', error);
          if (response instanceof Socket) {
            response.destroy(error);
            return;
          }
          if (!response.headersSent) {
            response.writeHead(502, { 'Content-Type': 'application/json' });
          }
          response.end(JSON.stringify({ message: 'Database API is unavailable' }));
        },
      },
    }),
  );

  return app;
}
