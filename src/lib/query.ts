import { useCallback, useEffect, useRef, useState } from 'react';

export interface QState<T> { data: T | null; error: string | null; loading: boolean; reload: () => void }

/** Tiny data hook: re-runs when deps change; ignores stale responses. */
export function useQuery<T>(deps: unknown[], fn: () => Promise<T>, enabled = true): QState<T> {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: enabled });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn); fnRef.current = fn;
  useEffect(() => {
    if (!enabled) { setState({ data: null, error: null, loading: false }); return; }
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Request timed out. Please try again.')), 18000);
    });
    Promise.race([Promise.resolve().then(() => fnRef.current()), timeout]).then(
      (data) => { if (alive) setState({ data, error: null, loading: false }); },
      (e: unknown) => { if (alive) setState({ data: null, error: e instanceof Error ? e.message : 'Unable to load data. Please try again.', loading: false }); },
    ).finally(() => { if (timeoutId) clearTimeout(timeoutId); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

type Toast = { id: number; msg: string; kind: 'ok' | 'err' };
const subs = new Set<(t: Toast[]) => void>();
let toasts: Toast[] = []; let seq = 0;
export function toast(msg: string, kind: 'ok' | 'err' = 'ok') {
  const t = { id: ++seq, msg, kind };
  toasts = [...toasts, t]; subs.forEach((s) => s(toasts));
  setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); subs.forEach((s) => s(toasts)); }, 4000);
}
export function useToasts(): Toast[] {
  const [list, setList] = useState(toasts);
  useEffect(() => { subs.add(setList); return () => { subs.delete(setList); }; }, []);
  return list;
}

/** Maps server error codes (RAISE EXCEPTION 'CODE') to readable text. */
export const ERROR_TEXT: Record<string, string> = {
  LESSONS_INCOMPLETE: 'Complete every lesson of your current level first.',
  DAILY_LIMIT: 'Only one final exam attempt is allowed per day. Try again tomorrow.',
  NOT_CURRENT_LEVEL: 'This exam is not for your current level.',
  NO_BLUEPRINT: 'This exam has not been configured by the administrator yet.',
  EXAM_NOT_READY: 'This exam does not have enough questions yet. Please try later.',
  NO_LESSONS: 'This level has no published lessons yet.',
  ATTEMPT_ACTIVE: 'You already have an exam in progress.',
  EXPIRED: 'Time is up for this exam.',
  TOO_MANY_PENDING: 'You already have pending Premium requests. Please complete payment on WhatsApp.',
  LIMIT_REACHED: 'Daily AI message limit reached.',
  NOT_CONFIGURED: 'This feature needs server configuration that is not set up yet.',
  RATE_LIMIT: 'You are doing that too often. Please wait a bit.',
  ALREADY_ACTIVE: 'This student already has an active subscription. Revoke it first (rule for renewals is not decided yet).',
  FORBIDDEN: 'You do not have permission to do that.',
  PREMIUM_REQUIRED: 'This feature is part of Premium (AI Teacher, Writing and Speaking).',
  PROVIDER_QUOTA: 'The free AI capacity for today is used up. It resets at 00:00 UTC.',
  PROVIDER_UNAVAILABLE: 'The AI service is not reachable right now. Please try again later.',
  PLATFORM_DAILY_LIMIT: 'The AI service reached its daily capacity. It resets at 00:00 UTC.',
  RATE_LIMITED: 'Too many requests. Please wait a minute.',
  BAD_RESPONSE: 'The AI provider returned an empty or invalid response. Please try again; no score was saved.',
  PLAN_CONTEXT_UNAVAILABLE: 'Your learning progress could not be loaded. Please try again.',
  PLACEMENT_TEST_NOT_READY: 'The placement test is not ready yet. The administrator must publish enough questions for all four skills.',
  PLACEMENT_TEST_INCOMPLETE: 'The placement test was not completed. Please answer all questions before submitting.',
  PLACEMENT_TEST_NOT_CONFIGURED: 'The placement test has not been configured by the administrator yet.',
  LEVEL_LOCKED: 'This content belongs to a level you have not unlocked yet.',
  LEVEL_ALREADY_COMPLETED: 'You already passed this level.',
  RUBRIC_INCOMPLETE: 'Score every criterion from 0 to 5.',
  RUBRIC_OUT_OF_RANGE: 'Each criterion must be between 0 and 5.',
  LESSON_NOT_AVAILABLE: 'This lesson is not available on your plan.',
};
export const errText = (e: unknown): string => {
  const m = (e as Error)?.message ?? String(e);
  return ERROR_TEXT[m] ?? ERROR_TEXT[(e as { code?: string })?.code ?? ''] ?? m;
};

/** Friendly text for an Edge Function error ({code, message}). Unknown codes show the server message. */
export const fnError = (e: { code?: string; message: string }): string => ERROR_TEXT[e.code ?? ''] ?? e.message;
