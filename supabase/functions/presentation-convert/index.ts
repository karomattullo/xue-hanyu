import { adminClient, json, preflight, requireAdmin } from '../_shared/http.ts';
import { hmacHex } from '../_shared/files.ts';

// Starts PPTX -> PDF conversion on the external converter (see /converter).
Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const url = Deno.env.get('CONVERTER_URL'); const secret = Deno.env.get('CONVERTER_HMAC_SECRET');
  if (!url || !secret) return json(req, { error: 'NOT_CONFIGURED' }, 501);
  const { file_id } = await req.json().catch(() => ({}));
  if (typeof file_id !== 'string' || !file_id) return json(req, { error: 'BAD_REQUEST' }, 400);
  const admin = adminClient();
  const { data: f } = await admin.from('presentation_files').select('id,presentation_id,storage_path,kind,conversion')
    .eq('id', file_id).eq('kind', 'original_pptx').maybeSingle();
  if (!f) return json(req, { error: 'NOT_FOUND' }, 404);
  if (f.conversion === 'processing') return json(req, { error: 'ALREADY_PROCESSING' }, 409);
  const outPath = `${f.presentation_id}/${crypto.randomUUID()}.pdf`;
  const { data: src, error: srcError } = await admin.storage.from('presentations').createSignedUrl(f.storage_path, 600);
  const { data: up, error: upError } = await admin.storage.from('presentations').createSignedUploadUrl(outPath);
  if (srcError || upError || !src || !up) return json(req, { error: 'STORAGE_ERROR' }, 500);
  const { error: markError } = await admin.from('presentation_files')
    .update({ conversion: 'processing', conversion_error: null }).eq('id', file_id);
  if (markError) return json(req, { error: 'DB_ERROR' }, 503);
  const payload = JSON.stringify({ file_id, source_url: src.signedUrl, upload_url: up.signedUrl, output_path: outPath,
    callback_url: Deno.env.get('SUPABASE_URL') + '/functions/v1/presentation-convert-callback', ts: Date.now() });
  try {
    const r = await fetch(url.replace(/\/$/, '') + '/convert', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-signature': await hmacHex(secret, payload) }, body: payload,
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) {
      await admin.from('presentation_files').update({ conversion: 'failed', conversion_error: 'converter_http_' + r.status }).eq('id', file_id).eq('conversion', 'processing');
      return json(req, { error: 'CONVERTER_ERROR' }, 502);
    }
    return json(req, { status: 'processing' }, 202);
  } catch {
    await admin.from('presentation_files').update({ conversion: 'failed', conversion_error: 'converter_unreachable' }).eq('id', file_id).eq('conversion', 'processing');
    return json(req, { error: 'CONVERTER_UNAVAILABLE' }, 502);
  }
});
