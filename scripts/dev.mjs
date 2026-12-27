// Dev server: esbuild watch + serve with SPA fallback; Tailwind CSS rebuilt on every change.
import { context } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadEnv, esbuildOptions, buildCss } from './build.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, '.dev');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'public'))) if (!f.startsWith('_')) fs.cpSync(path.join(root, 'public', f), path.join(out, f), { recursive: true });
fs.copyFileSync(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs'), path.join(out, 'pdf.worker.mjs'));
const pdfRoot = path.dirname(path.dirname(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs')));
for (const d of ['cmaps', 'standard_fonts']) fs.cpSync(path.join(pdfRoot, d), path.join(out, 'pdfjs', d), { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('<!--ASSETS-->', '<link rel="stylesheet" href="/styles.css" />\n    <script type="module" src="/main.js"></script>'));

const cssPlugin = { name: 'css', setup(b) { b.onEnd(async () => { fs.writeFileSync(path.join(out, 'styles.css'), await buildCss(false)); }); } };
const ctx = await context({ ...esbuildOptions({ ...loadEnv(), NODE_ENV: 'development' }), outdir: out, entryNames: 'main', chunkNames: 'chunks/[name]-[hash]', sourcemap: true, plugins: [cssPlugin] });
await ctx.watch();
const { port } = await ctx.serve({ servedir: out, port: 5173, fallback: path.join(out, 'index.html') });
console.log(`Xue Hanyu dev server: http://localhost:${port}`);
