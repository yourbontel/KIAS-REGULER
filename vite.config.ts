import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import path from 'path';
import { defineConfig, type Connect, type Plugin, type ViteDevServer } from 'vite';

const ROOT_DIR = import.meta.dirname;
const MAX_LOCAL_BODY_BYTES = 2 * 1024 * 1024;

function mountLocalApiRoute(server: ViteDevServer, route: string, modulePath: string) {
  server.middlewares.use(route, async (req: Connect.IncomingMessage, res) => {
    try {
      const url = new URL(req.url || '', 'http://localhost');
      const query: Record<string, string> = {};
      url.searchParams.forEach((value, key) => {
        query[key] = value;
      });

      let body: unknown = undefined;
      if (req.method === 'POST') {
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        for await (const chunk of req) {
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          totalBytes += buf.length;
          if (totalBytes > MAX_LOCAL_BODY_BYTES) {
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Payload terlalu besar.' }));
            return;
          }
          chunks.push(buf);
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        if (raw) {
          try {
            body = JSON.parse(raw);
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Format JSON tidak valid.' }));
            return;
          }
        } else {
          body = {};
        }
      }

      const vercelReq = Object.assign(req, { query, body });
      const vercelRes = Object.assign(res, {
        status(code: number) {
          res.statusCode = code;
          return vercelRes;
        },
        json(payload: unknown) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(payload));
          return vercelRes;
        },
      });

      const mod = await server.ssrLoadModule(modulePath);
      await mod.default(vercelReq, vercelRes);
    } catch (err) {
      console.error(`Local ${route} error:`, err);
      if (!res.writableEnded) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Local API handler error.' }));
      }
    }
  });
}

function localApiPlugin(): Plugin {
  const virtualPgId = '\0local-pg-cjs-shim';
  return {
    name: 'local-vercel-api',
    resolveId(id, _importer, options) {
      if (options?.ssr && id === 'pg') {
        return virtualPgId;
      }
    },
    load(id) {
      if (id === virtualPgId) {
        return [
          "import { createRequire } from 'node:module';",
          'const require = createRequire(import.meta.url);',
          "const pg = require('pg');",
          'export const { Pool, Client, Query, Connection, Result, DatabaseError, TypeOverrides, escapeIdentifier, escapeLiteral, defaults, types, utils } = pg;',
          'export default pg;',
        ].join('\n');
      }
    },
    configureServer(server) {
      dotenv.config({ path: '.env.local' });
      dotenv.config();
      mountLocalApiRoute(server, '/api/student-auth', '/api/student-auth.ts');
      mountLocalApiRoute(server, '/api/student-data', '/api/student-data.ts');
      mountLocalApiRoute(server, '/api/reguler2-exam', '/api/reguler2-exam.ts');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(ROOT_DIR, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(ROOT_DIR, 'index.html'),
          ujian: path.resolve(ROOT_DIR, 'ujian.html'),
          jawaban: path.resolve(ROOT_DIR, 'jawaban.html'),
        },
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('react')) return 'vendor-react';
              return 'vendor';
            }
            if (id.includes('/src/data/exams/') || id.includes('\\src\\data\\exams\\')) {
              return 'shorof-exams';
            }
            if (id.includes('/src/data/babs/') || id.includes('\\src\\data\\babs\\')) {
              return 'shorof-babs';
            }
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
