/** Rubric scoring for free-response answers. Mirrors app.rubric_score() in supabase/migrations/0011_v2_fixes.sql (the database is authoritative). */
export type FreeType = 'free_writing' | 'audio_response';
export const CRITERIA: Record<FreeType, string[]> = {
  free_writing: ['grammar', 'vocabulary', 'structure', 'relevance'],
  audio_response: ['pronunciation', 'grammar', 'vocabulary', 'relevance'],
};
export const CRITERION_LABEL: Record<string, string> = { grammar: 'Grammar', vocabulary: 'Vocabulary', structure: 'Sentence structure', relevance: 'Relevance to the question', pronunciation: 'Pronunciation' };

export function isRubricComplete(type: FreeType, rubric: Record<string, number | undefined>): boolean {
  return CRITERIA[type].every((c) => { const v = rubric[c]; return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 5; });
}
export function rubricScore(type: FreeType, rubric: Record<string, number | undefined>, max: number, weights: Record<string, number> = {}): number {
  if (!isRubricComplete(type, rubric)) throw new Error('RUBRIC_INCOMPLETE');
  let tot = 0, wsum = 0;
  for (const c of CRITERIA[type]) { const w = weights[c] ?? 1; tot += ((rubric[c] as number) / 5) * w; wsum += w; }
  if (wsum === 0) throw new Error('RUBRIC_INVALID');
  return Math.round(((max * tot) / wsum) * 100) / 100;
}
/** An item counts as "correct" for level estimation when it reaches 60% of its maximum. */
export const rubricCorrect = (score: number, max: number) => score >= max * 0.6;

/** Final-exam rule: compare the UNROUNDED percentage with the threshold (69.999 does not pass 70). */
export const passes = (scored: number, max: number, thresholdPercent = 70) => max > 0 && (scored * 100) / max >= thresholdPercent;
