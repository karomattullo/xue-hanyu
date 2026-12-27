// Optional PPTX -> PDF converter (LibreOffice). Deploy separately (Docker). Authenticated with HMAC; see Dockerfile.
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import os from 'node:os';
const run = promisify(execFile);
const SECRET = process.env.CONVERTER_HMAC_SECRET;
if (!SECRET) throw new Error('CONVERTER_HMAC_SECRET is required');
const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('hex');

async function convert(job) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'hy-'));
  const result = { file_id: job.file_id, output_path: job.output_path, ts: Date.now() };
  try {
    const src = path.join(dir, 'in.pptx');
    const res = await fetch(job.source_url);
    if (!res.ok) throw new Error('download_' + res.status);
    await fs.writeFile(src, Buffer.from(await res.arrayBuffer()));
    await run('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', dir, src], { timeout: 120000 });
    const pdf = await fs.readFile(path.join(dir, 'in.pdf'));
    const up = await fetch(job.upload_url, { method: 'PUT', headers: { 'content-type': 'application/pdf' }, body: pdf });
    if (!up.ok) throw new Error('upload_' + up.status);
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    Object.assign(result, { status: 'done', size: pdf.length, page_count: pages || null });
  } catch (e) {
    Object.assign(result, { status: 'failed', error: String(e.message).slice(0, 200) });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
  const body = JSON.stringify(result);
  await fetch(job.callback_url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-signature': sign(body) }, body });
}

http.createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/convert') { res.writeHead(404).end(); return; }
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString();
  const given = Buffer.from(req.headers['x-signature'] || ''); const want = Buffer.from(sign(raw));
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) { res.writeHead(401).end(); return; }
  const job = JSON.parse(raw);
  if (Math.abs(Date.now() - job.ts) > 600000) { res.writeHead(401).end(); return; }
  res.writeHead(202).end();
  convert(job).catch(() => {});
}).listen(process.env.PORT || 8080);
