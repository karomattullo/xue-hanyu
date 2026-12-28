import { build } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

export function loadEnv() {
  const env = { ...process.env };
  for (const f of ['.env', '.env.local']) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) env[m[1]] = m[2].replace(/^["']|["']$/g, '').replace(/\s+#.*$/, '');
    }
  }
  return env;
}

export function defines(env) {
  return {
    __SUPABASE_URL__: JSON.stringify(env.VITE_SUPABASE_URL ?? ''),
    __SUPABASE_ANON_KEY__: JSON.stringify(env.VITE_SUPABASE_ANON_KEY ?? ''),
    __APP_TARGET__: JSON.stringify(env.VITE_APP_TARGET ?? 'web'),
    __TELEGRAM_URL__: JSON.stringify(env.VITE_TELEGRAM_URL ?? ''),
    'process.env.NODE_ENV': JSON.stringify(env.NODE_ENV ?? 'production'),
  };
}

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

export async function buildCss(minify = true) {
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  const compiler = await compile(css, {
    base: root,
    onDependency() {},
    async loadStylesheet(id, base) {
      if (id === 'tailwindcss') {
        const p = require.resolve('tailwindcss/index.css');
        return { path: p, base: path.dirname(p), content: fs.readFileSync(p, 'utf8') };
      }
      const p = path.resolve(base, id);
      return { path: p, base: path.dirname(p), content: fs.readFileSync(p, 'utf8') };
    },
  });
  const files = [...walk(path.join(root, 'src')), path.join(root, 'index.html')].filter((f) => /\.(tsx?|html)$/.test(f));
  const candidates = new Set();
  for (const f of files) for (const t of fs.readFileSync(f, 'utf8').split(/[\s"'`<>{}]+/)) if (t) candidates.add(t);
  const out = compiler.build([...candidates]);
  const { transform } = await import('esbuild');
  return minify ? (await transform(out, { loader: 'css', minify: true })).code : out;
}

export const esbuildOptions = (env) => ({
  entryPoints: [path.join(root, 'src/main.tsx')],
  bundle: true, format: 'esm', splitting: true, platform: 'browser', target: 'es2022', jsx: 'automatic',
  define: defines(env), metafile: true, logLevel: 'warning',
  external: ['canvas', 'fs', 'path', 'zlib', 'http', 'https', 'url', 'module', 'node:*'],
  loader: { '.svg': 'dataurl', '.woff2': 'file' },
});

async function main() {
  const env = loadEnv();
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
  const res = await build({
    ...esbuildOptions(env), outdir: path.join(dist, 'assets'), entryNames: '[name]-[hash]', chunkNames: 'chunks/[name]-[hash]',
    minify: true, sourcemap: false,
  });
  const entry = Object.entries(res.metafile.outputs).find(([, o]) => o.entryPoint)?.[0];
  if (!entry) throw new Error('esbuild did not produce an entry-point bundle');
  // esbuild metafile output keys may be absolute or cwd-relative; resolve both safely.
  const entryPath = path.isAbsolute(entry) ? entry : path.resolve(root, entry);
  const js = '/' + path.relative(dist, entryPath).replace(/\\/g, '/');
  if (js.startsWith('/../') || js === '/') throw new Error(`Invalid entry bundle path: ${entry} -> ${js}`);
  if (!fs.existsSync(entryPath)) throw new Error(`Entry bundle missing from dist: ${entryPath}`);
  const css = await buildCss(true);
  const cssName = `assets/styles-${Date.now().toString(36)}.css`;
  fs.writeFileSync(path.join(dist, cssName), css);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    .replace('<!--ASSETS-->', `<link rel="stylesheet" href="/${cssName}" />\n    <script type="module" src="${js}"></script>`);
  fs.writeFileSync(path.join(dist, 'index.html'), html);
  for (const f of fs.readdirSync(path.join(root, 'public'))) fs.cpSync(path.join(root, 'public', f), path.join(dist, f), { recursive: true });
  fs.copyFileSync(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs'), path.join(dist, 'pdf.worker.mjs'));
  const pdfRoot = path.dirname(path.dirname(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs')));
  for (const d of ['cmaps', 'standard_fonts']) fs.cpSync(path.join(pdfRoot, d), path.join(dist, 'pdfjs', d), { recursive: true });
  const size = walk(dist).reduce((n, f) => n + fs.statSync(f).size, 0);
  console.log(`build ok: dist/ ${(size / 1024).toFixed(0)} KiB, target=${env.VITE_APP_TARGET ?? 'web'}`);
}

if (process.argv[1] && path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1])) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
