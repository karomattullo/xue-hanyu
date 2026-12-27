/** Client-side preview of the server SM-2 schedule (the database function is authoritative). */
export interface SrsState { ease: number; interval: number; reps: number; lapses: number }
export function nextReview(s: SrsState, grade: number): SrsState & { dueInDays: number } {
  if (grade < 3) return { ease: s.ease, interval: 0, reps: 0, lapses: s.lapses + 1, dueInDays: 10 / 1440 };
  const reps = s.reps + 1;
  const interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(s.interval * s.ease);
  const ease = Math.max(1.3, s.ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  return { ease, interval, reps, lapses: s.lapses, dueInDays: interval };
}
export const GRADE_BUTTONS = [
  { label: 'Again', grade: 1 }, { label: 'Hard', grade: 3 }, { label: 'Good', grade: 4 }, { label: 'Easy', grade: 5 },
];
