import { defineConfig, type Plugin } from 'vitest/config';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import dictHandler from './netlify/functions/dict';
import aiGradeHandler from './netlify/functions/ai-grade';
import ttsHandler from './netlify/functions/tts';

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
              : url.startsWith('/.netlify/functions/tts')
                ? ttsHandler
                : null;

          if (!handler) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Function not found' }));
            return;
          }

          const webRes = await handler(webReq);
          res.statusCode = webRes.status;
          webRes.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await webRes.arrayBuffer()));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Dev function error' }));
        }
      });
    },
  };
}

function swPrecachePlugin(): Plugin {
  return {
    name: 'sw-precache-assets',
    closeBundle() {
      const distDir = resolve(process.cwd(), 'dist');
      const swPath = resolve(distDir, 'sw.js');
      const assetsDir = resolve(distDir, 'assets');
      try {
        const assetFiles = readdirSync(assetsDir).map((f) => `./assets/${f}`);
        let sw = readFileSync(swPath, 'utf8');
        sw = sw.replace(/const CACHE_NAME = '[^']+';/, `const CACHE_NAME = 'hangul-studio-${Date.now()}';`);
        sw = sw.replace(
          /cache\.addAll\(\[([\s\S]*?)\]\)/,
          `cache.addAll([\n          './',\n          ${assetFiles.map((f) => `'${f}'`).join(',\n          ')}\n        ])`
        );
        writeFileSync(swPath, sw, 'utf8');
      } catch {
        // Ignore when running tests or when dist/sw.js is absent
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), netlifyFunctionsDevPlugin(), swPrecachePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor';
          }
          const packMatch = id.match(/\/src\/data\/vocabPacks\/(pack\d+)\.ts/);
          if (packMatch) {
            return `vocab-${packMatch[1]}`;
          }
          if (id.includes('/src/data/vocabPacks/')) {
            return 'vocab-packs-core';
          }
          if (id.includes('/src/data/topik1')) {
            return 'topik-data-1';
          }
          if (id.includes('/src/data/topik2')) {
            return 'topik-data-2';
          }
          if (id.includes('/src/data/topik') && !id.includes('topikTypes')) {
            return 'topik-data-core';
          }
          if (id.includes('/src/data/grammarDetails')) {
            return 'grammar-details';
          }
          if (id.includes('/src/data/grammarExtra')) {
            return 'grammar-extra';
          }
          if (id.includes('/src/data/grammarQuiz')) {
            return 'grammar-quiz';
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
