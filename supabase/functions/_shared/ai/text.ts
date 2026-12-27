import { AIError } from './types.ts';

const strip = (s: string) => s.normalize('NFKC').replace(/[\s\u3000.,!?;:'"“”‘’，。！？；：、（）()\[\]【】《》—\-_/\\]/g, '').toLowerCase();
/** Character-level similarity 0..100 between what the speech recogniser heard and the target text. This is NOT a pronunciation score. */
export function transcriptMatch(heard: string, target: string): number {
  const a = [...strip(heard)], b = [...strip(target)];
  if (!a.length && !b.length) return 100; if (!a.length || !b.length) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return Math.round((1 - prev[b.length]! / Math.max(a.length, b.length)) * 100);
}
export function extractJson(text: string): unknown {
  const m = text.match(/\{[\s\S]*\}/); if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
export const WRITING_CRITERIA = ['grammar', 'vocabulary', 'structure', 'relevance'] as const;
/** Validates a model-produced rubric: every criterion present, a number 0..5. Anything else is rejected (never repaired or invented). */
export function parseRubric(raw: unknown): { rubric: Record<string, number>; comments: Record<string, string> } {
  const o = raw as Record<string, any> | null; if (!o || typeof o !== 'object') throw new AIError('BAD_RESPONSE', 'model did not return a rubric');
  const rubric: Record<string, number> = {}; const comments: Record<string, string> = {};
  for (const c of WRITING_CRITERIA) {
    const v = typeof o[c] === 'object' && o[c] !== null ? o[c].score : o[c]; const n = Number(v);
    if (v === undefined || v === null || v === '' || !Number.isFinite(n) || n < 0 || n > 5) throw new AIError('BAD_RESPONSE', `rubric criterion "${c}" missing or out of range`);
    rubric[c] = Math.round(n * 2) / 2; const cm = typeof o[c] === 'object' ? o[c].comment : o[`${c}_comment`]; if (typeof cm === 'string') comments[c] = cm.slice(0, 300);
  }
  return { rubric, comments };
}
