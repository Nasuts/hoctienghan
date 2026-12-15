import { defineConfig, type Plugin } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import dictHandler from './netlify/functions/dict';
import aiGradeHandler from './netlify/functions/ai-grade';

function netlifyFunctionsDevPlugin(): Plugin {
  return {
    name: 'netlify-functions-dev',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }

      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        if (!url.startsWith('/.netlify/functions/')) {
          return next();
        }

        try {
          const fullUrl = `http://localhost${url}`;
          let webReq: Request;

          if (req.method === 'POST') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            webReq = new Request(fullUrl, {
              method: 'POST',
              headers: req.headers as HeadersInit,
              body: Buffer.concat(chunks),
            });
          } else {
            webReq = new Request(fullUrl, {
              method: req.method ?? 'GET',
              headers: req.headers as HeadersInit,
            });
          }

          const handler = url.startsWith('/.netlify/functions/dict')
            ? dictHandler
            : url.startsWith('/.netlify/functions/ai-grade')
              ? aiGradeHandler
              : null;

          if (!handler) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Function not found' }));
            return;
          }

          const webRes = await handler(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await webRes.text());
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Dev function error' }));
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), netlifyFunctionsDevPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
