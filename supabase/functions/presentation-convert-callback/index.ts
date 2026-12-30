import { adminClient } from '../_shared/http.ts';
import { hmacHex, safeEqual } from '../_shared/files.ts';

// Webhook called by the converter. Authenticated by HMAC + a strict timestamp window.
Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const secret = Deno.env.get('CONVERTER_HMAC_SECRET');
  if (!secret) return new Response('not configured', { status: 501 });
  const raw = await req.text();
  if (raw.length > 32_768) return new Response('payload too large', { status: 413 });
  const sig = req.headers.get('x-signature') ?? '';
  if (!safeEqual(sig, await hmacHex(secret, raw))) return new Response('bad signature', { status: 401 });
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return new Response('bad json', { status: 400 }); }
  const ts = Number(b.ts);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > 10 * 60 * 1000) return new Response('stale', { status: 401 });
  if (typeof b.file_id !== 'string' || !b.file_id) return new Response('bad file id', { status: 400 });

  const admin = adminClient();
  const { data: src } = await admin.from('presentation_files')
    .select('id,presentation_id,kind,conversion').eq('id', b.file_id).maybeSingle();
  if (!src || src.kind !== 'original_pptx') return new Response('unknown file', { status: 404 });
  if (src.conversion !== 'processing') return new Response('already handled or not processing', { status: 409 });

  if (b.status !== 'done') {
    const { data: changed, error } = await admin.from('presentation_files')
      .update({ conversion: 'failed', conversion_error: String(b.error ?? 'unknown').slice(0, 300) })
      .eq('id', src.id).eq('conversion', 'processing').select('id').maybeSingle();
    if (error) return new Response('database error', { status: 503 });
    return changed ? new Response('ok') : new Response('already handled', { status: 409 });
  }

  const outputPath = typeof b.output_path === 'string' ? b.output_path : '';
  const expectedOutput = new RegExp('^' + src.presentation_id.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\if (!outputPath.startsWith(src.presentation_id + '/') || outputPath.includes('..') || !outputPath.endsWith('.pdf')) {') + '/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\\\.pdf
    return new Response('invalid output path', { status: 400 });
  }
  const size = Number(b.size);
  const pageCount = Number(b.page_count);
  if (!Number.isSafeInteger(size) || size < 1 || size > 50 * 1024 * 1024) return new Response('invalid output size', { status: 400 });
  const { data: output, error: outputError } = await admin.storage.from('presentations').createSignedUrl(outputPath, 60);
  if (outputError || !output) return new Response('output file missing', { status: 404 });

  // Atomically claim the callback so a replay cannot create duplicate rendered files.
  const { data: claimed, error: claimError } = await admin.from('presentation_files')
    .update({ conversion: 'done', conversion_error: null }).eq('id', src.id).eq('conversion', 'processing')
    .select('id,presentation_id').maybeSingle();
  if (claimError) return new Response('database error', { status: 503 });
  if (!claimed) return new Response('already handled', { status: 409 });

  await admin.from('presentation_files').update({ is_current: false })
    .eq('presentation_id', src.presentation_id).eq('kind', 'rendered_pdf');
  const { error: insertError } = await admin.from('presentation_files').insert({
    presentation_id: src.presentation_id, kind: 'rendered_pdf', storage_path: outputPath,
    mime_type: 'application/pdf', size_bytes: size,
    page_count: Number.isSafeInteger(pageCount) && pageCount > 0 && pageCount <= 2000 ? pageCount : null,
    conversion: 'done', is_current: true,
  });
  if (insertError) {
    await admin.from('presentation_files').update({ conversion: 'failed', conversion_error: 'callback_db_insert_failed' }).eq('id', src.id);
    return new Response('database error', { status: 503 });
  }
  if (Number.isSafeInteger(pageCount) && pageCount > 0 && pageCount <= 2000) {
    await admin.from('presentations').update({ page_count: pageCount }).eq('id', src.presentation_id);
  }
  return new Response('ok');
});
, 'i');
  if (!expectedOutput.test(outputPath) || outputPath.includes('..') || outputPath.includes('\\\\')) {
    return new Response('invalid output path', { status: 400 });
  }
  const size = Number(b.size);
  const pageCount = Number(b.page_count);
  if (!Number.isSafeInteger(size) || size < 1 || size > 50 * 1024 * 1024) return new Response('invalid output size', { status: 400 });
  const { data: output, error: outputError } = await admin.storage.from('presentations').createSignedUrl(outputPath, 60);
  if (outputError || !output) return new Response('output file missing', { status: 404 });

  // Atomically claim the callback so a replay cannot create duplicate rendered files.
  const { data: claimed, error: claimError } = await admin.from('presentation_files')
    .update({ conversion: 'done', conversion_error: null }).eq('id', src.id).eq('conversion', 'processing')
    .select('id,presentation_id').maybeSingle();
  if (claimError) return new Response('database error', { status: 503 });
  if (!claimed) return new Response('already handled', { status: 409 });

  await admin.from('presentation_files').update({ is_current: false })
    .eq('presentation_id', src.presentation_id).eq('kind', 'rendered_pdf');
  const { error: insertError } = await admin.from('presentation_files').insert({
    presentation_id: src.presentation_id, kind: 'rendered_pdf', storage_path: outputPath,
    mime_type: 'application/pdf', size_bytes: size,
    page_count: Number.isSafeInteger(pageCount) && pageCount > 0 && pageCount <= 2000 ? pageCount : null,
    conversion: 'done', is_current: true,
  });
  if (insertError) {
    await admin.from('presentation_files').update({ conversion: 'failed', conversion_error: 'callback_db_insert_failed' }).eq('id', src.id);
    return new Response('database error', { status: 503 });
  }
  if (Number.isSafeInteger(pageCount) && pageCount > 0 && pageCount <= 2000) {
    await admin.from('presentations').update({ page_count: pageCount }).eq('id', src.presentation_id);
  }
  return new Response('ok');
});
