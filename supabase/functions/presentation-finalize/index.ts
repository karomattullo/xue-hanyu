import { adminClient, json, preflight, requireAdmin } from '../_shared/http.ts';
import { validatePresentation } from '../_shared/files.ts';

// Called by the admin UI after a direct upload to the private "presentations" bucket.
Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const raw = await req.text();
  if (raw.length > 8192) return json(req, { error: 'PAYLOAD_TOO_LARGE' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json(req, { error: 'BAD_JSON' }, 400); }
  const { presentation_id, path, name, page_count } = body;
  const id = String(presentation_id ?? '');
  const objectPath = String(path ?? '');
  const fileName = String(name ?? '');
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuid.test(id) || !objectPath.startsWith(id + '/') || objectPath.length > 512 ||
      objectPath.includes('..') || objectPath.includes('\\') || /[\x00-\x1f\x7f]/.test(objectPath) ||
      fileName.length < 1 || fileName.length > 255 || /[\x00-\x1f\x7f]/.test(fileName)) {
    return json(req, { error: 'BAD_REQUEST' }, 400);
  }
  const pages = Number(page_count);
  const safePageCount = Number.isSafeInteger(pages) && pages > 0 && pages <= 2000 ? pages : null;
  const admin = adminClient();
  const { data: signed } = await admin.storage.from('presentations').createSignedUrl(objectPath, 60);
  if (!signed) return json(req, { error: 'OBJECT_NOT_FOUND' }, 404);
  const head = await fetch(signed.signedUrl, { headers: { range: 'bytes=0-65535' } });
  const bytes = new Uint8Array(await head.arrayBuffer());
  const total = Number((head.headers.get('content-range') ?? '').split('/')[1] ?? head.headers.get('content-length') ?? 0);
  const check = validatePresentation(fileName, total, bytes);
  if (!check.ok) {
    await admin.storage.from('presentations').remove([objectPath]);
    return json(req, { error: check.error }, 422);
  }
  const kind = check.kind === 'pdf' ? 'original_pdf' : 'original_pptx';
  await admin.from('presentation_files').update({ is_current: false }).eq('presentation_id', presentation_id).eq('kind', kind);
  const converterOn = !!(Deno.env.get('CONVERTER_URL') && Deno.env.get('CONVERTER_HMAC_SECRET'));
  const { data: row, error } = await admin.from('presentation_files').insert({
    presentation_id, kind, storage_path: objectPath, size_bytes: total,
    mime_type: check.kind === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    page_count: check.kind === 'pdf' ? safePageCount : null,
    conversion: check.kind === 'pdf' ? 'not_needed' : converterOn ? 'queued' : 'not_needed',
  }).select('*').single();
  if (error) return json(req, { error: 'DB_ERROR', detail: error.message }, 500);
  if (check.kind === 'pdf' && safePageCount !== null) await admin.from('presentations').update({ page_count: safePageCount }).eq('id', presentation_id);
  await admin.from('audit_logs').insert({ actor_id: auth.user.id, action: 'presentation.upload', entity_type: 'presentations', entity_id: presentation_id, detail: { kind, size: total } });
  return json(req, { file: row, needs_companion_pdf: check.kind === 'pptx' && !converterOn });
});
