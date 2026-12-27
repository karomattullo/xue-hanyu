import { useEffect } from 'react';
import { sb } from './supabase';

/** Heartbeat for Personal Statistics (total study time): +60s per minute while the tab is visible. */
export function useStudyTimer() {
  useEffect(() => {
    const i = setInterval(() => { if (document.visibilityState === 'visible') sb.rpc('log_study_time', { p_seconds: 60 }).then(() => {}); }, 60000);
    return () => clearInterval(i);
  }, []);
}
