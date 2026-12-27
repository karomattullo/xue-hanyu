// Fails the build if the browser bundle contains anything that looks like a secret.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(scriptDir, '../dist');
const bad = [];

const patterns = [
  [/service_role/i, 'service_role'],
  [/SERVICE_ROLE_KEY\s*[:=]\s*["'][A-Za-z0-9._-]{16,}/, 'service key value'],
  [/AI_API_KEY\s*[:=]\s*["'][A-Za-z0-9._-]{16,}/, 'AI key value'],
  [/sk-ant-[A-Za-z0-9_-]{10,}/, 'Anthropic key'],
  [/sk-[A-Za-z0-9]{32,}/, 'OpenAI-style key'],
  [/CONVERTER_HMAC_SECRET\s*[:=]\s*["'][A-Za-z0-9._-]{16,}/, 'converter secret value'],
  [/BEGIN (RSA |EC )?PRIVATE KEY/, 'private key']
];

function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|mjs|html|css|json)$/.test(e.name)) scan(p);
  }
}

function scan(p) {
  const s = fs.readFileSync(p, 'utf8');
  for (const [re, name] of patterns) {
    if (re.test(s)) bad.push(`${path.relative(dist, p)}: ${name}`);
  }
  for (const m of s.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.([A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g)) {
    try {
      const role = JSON.parse(Buffer.from(m[1], 'base64url').toString()).role;
      if (role && role !== 'anon') bad.push(`${path.relative(dist, p)}: JWT with role=${role}`);
    } catch {}
  }
}

if (!fs.existsSync(dist)) {
  console.error(`dist/ missing: ${dist}`);
  process.exit(1);
}

walk(dist);

if (bad.length) {
  console.error('SECRET CHECK FAILED:\n' + bad.join('\n'));
  process.exit(1);
}

console.log('bundle secret check: OK');
