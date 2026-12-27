// Pure helpers shared by Edge Functions, the browser uploader and unit tests.
export const MAX_PRESENTATION_BYTES = 50 * 1024 * 1024;

export type FileCheck = { ok: true; kind: 'pdf' | 'pptx' } | { ok: false; error: string };

const startsWith = (b: Uint8Array, sig: number[]) => sig.every((v, i) => b[i] === v);
const asciiIncludes = (b: Uint8Array, needle: string) => {
  const n = new TextEncoder().encode(needle);
  outer: for (let i = 0; i + n.length <= b.length; i++) {
    for (let j = 0; j < n.length; j++) if (b[i + j] !== n[j]) continue outer;
    return true;
  }
  return false;
};

/** Validate a presentation upload by extension, size AND magic bytes (never trust the declared MIME type). */
export function validatePresentation(fileName: string, size: number, head: Uint8Array, maxBytes = MAX_PRESENTATION_BYTES): FileCheck {
  const ext = fileName.toLowerCase().split('.').pop() ?? '';
  if (['pptm', 'ppsm', 'potm', 'ppt', 'exe', 'zip'].includes(ext)) return { ok: false, error: 'FORMAT_NOT_ALLOWED' };
  if (ext !== 'pdf' && ext !== 'pptx') return { ok: false, error: 'FORMAT_NOT_ALLOWED' };
  if (!(size > 0)) return { ok: false, error: 'EMPTY_FILE' };
  if (size > maxBytes) return { ok: false, error: 'FILE_TOO_LARGE' };
  if (ext === 'pdf') {
    return startsWith(head, [0x25, 0x50, 0x44, 0x46, 0x2d]) ? { ok: true, kind: 'pdf' } : { ok: false, error: 'NOT_A_PDF' };
  }
  const zip = startsWith(head, [0x50, 0x4b, 0x03, 0x04]);
  if (!zip) return { ok: false, error: 'NOT_A_PPTX' };
  if (!asciiIncludes(head, '[Content_Types].xml') && !asciiIncludes(head, 'ppt/')) return { ok: false, error: 'NOT_A_PPTX' };
  if (asciiIncludes(head, 'vbaProject.bin')) return { ok: false, error: 'MACROS_NOT_ALLOWED' };
  return { ok: true, kind: 'pptx' };
}

export const IMAGE_TYPES: Record<string, number[]> = { png: [0x89, 0x50, 0x4e, 0x47], jpg: [0xff, 0xd8, 0xff], jpeg: [0xff, 0xd8, 0xff], webp: [0x52, 0x49, 0x46, 0x46] };
export function validateImage(fileName: string, size: number, head: Uint8Array, maxBytes: number): boolean {
  const ext = fileName.toLowerCase().split('.').pop() ?? '';
  const sig = IMAGE_TYPES[ext];
  return !!sig && size > 0 && size <= maxBytes && startsWith(head, sig);
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
