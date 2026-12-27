import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (!['node_modules', 'dist', '.dev'].includes(e.name)) walk(p, out);
    } else if (/\.(tsx?|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

const rules = [
  [/dangerouslySetInnerHTML/, 'dangerouslySetInnerHTML is not allowed'],
  [/\binnerHTML\s*=/, 'innerHTML assignment is not allowed'],
  [/\beval\(|new Function\(/, 'eval/new Function is not allowed'],
  [/service_role|SERVICE_ROLE/, 'service-role key must never appear in frontend code'],
  [/console\.log\(/, 'remove console.log'],
  [/\.only\(/, 'remove .only from tests'],
];

for (const f of walk(path.join(root, 'src'))) {
  const s = fs.readFileSync(f, 'utf8');
  const rel = path.relative(root, f);

  for (const [re, msg] of rules) {
    if (re.test(s)) problems.push(`${rel}: ${msg}`);
  }

  if (/localStorage\.(set|get)Item/.test(s) && !/lib[\\/] (supabase|i18n)\.ts$/.test(f.replace(/\\/g, '/'))) {
    if (!/lib\/(supabase|i18n)\.ts$/.test(f.replace(/\\/g, '/'))) {
      problems.push(`${rel}: localStorage only allowed in lib/supabase.ts and lib/i18n.ts`);
    }
  }

  if (!f.endsWith('.tsx')) continue;

  for (const m of s.matchAll(/<(Button|button)\b([^>]*?)>/g)) {
    const attrs = m[2];
    if (/onClick|type=|disabled|\{\.\.\./.test(attrs)) continue;

    const idx = m.index;
    const open = s.lastIndexOf('<form', idx);
    const close = s.lastIndexOf('</form>', idx);

    if (open > close) continue;
    problems.push(`${rel}:${s.slice(0, idx).split('\n').length}: <${m[1]}> has no handler (dead control?)`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

console.log('lint: OK');
