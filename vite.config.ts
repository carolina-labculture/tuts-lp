import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync, existsSync } from 'node:fs';

/**
 * Só em `npm run dev`: atende POST /api/lead com a MESMA função da Cloudflare
 * (functions/_lib/handler.ts) em modo mock, lendo .dev.vars se existir.
 * Nunca entra no build.
 */
function devLeadApi(): Plugin {
  const readDevVars = () => {
    const vars: Record<string, string> = { LEAD_MODE: 'mock', TURNSTILE_BYPASS: 'true' };
    if (existsSync('.dev.vars')) {
      for (const line of readFileSync('.dev.vars', 'utf8').split('\n')) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m) vars[m[1]!] = m[2]!;
      }
    }
    vars.LEAD_MODE = 'mock'; // dev nunca fala com a API real
    return vars;
  };
  return {
    name: 'dev-lead-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/lead', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const host = req.headers.host ?? 'localhost';
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
        const request = new Request(`http://${host}/api/lead`, {
          method: req.method,
          headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        });
        const mod = (await server.ssrLoadModule('/functions/_lib/handler.ts')) as {
          handleLead: (r: Request, e: Record<string, string>) => Promise<Response>;
        };
        const out = await mod.handleLead(request, readDevVars());
        res.statusCode = out.status;
        out.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(await out.text());
      });
    },
  };
}

export default defineConfig({
  // BASE=./ só para a prévia estática (Artifact); o site real usa caminhos absolutos.
  base: process.env.BASE || '/',
  plugins: [react(), devLeadApi()],
  build: {
    // Source maps fora da produção (requisito de segurança).
    sourcemap: false,
    // Sem data: URIs: os ícones se repetem muito no HTML pré-renderizado.
    assetsInlineLimit: 0,
    target: 'es2020',
  },
  test: {
    include: ['tests/unit/**/*.test.ts', 'functions/**/*.test.ts'],
    environment: 'node',
  },
});
