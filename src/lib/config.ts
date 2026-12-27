declare const __SUPABASE_URL__: string;
declare const __SUPABASE_ANON_KEY__: string;
declare const __APP_TARGET__: string;
declare const __TELEGRAM_URL__: string;

export interface HyConfig { url: string; anonKey: string; telegramUrl?: string }
declare global { interface Window { __HY_CONFIG__?: HyConfig; Capacitor?: { isNativePlatform?: () => boolean; Plugins?: Record<string, any> } } }

/** Runtime config (window.__HY_CONFIG__, e.g. from /config.js) wins over build-time values. */
export const config = {
  get url(): string { return (typeof window !== 'undefined' && window.__HY_CONFIG__?.url) || __SUPABASE_URL__; },
  get anonKey(): string { return (typeof window !== 'undefined' && window.__HY_CONFIG__?.anonKey) || __SUPABASE_ANON_KEY__; },
  /** Public Telegram link (icon only; Telegram is not a student module). Empty = icon hidden. */
  get telegramUrl(): string { return (typeof window !== 'undefined' && window.__HY_CONFIG__?.telegramUrl) || (typeof __TELEGRAM_URL__ === 'string' ? __TELEGRAM_URL__ : ''); },
  target: (typeof __APP_TARGET__ === 'string' ? __APP_TARGET__ : 'web') as 'web' | 'android',
  get isConfigured(): boolean { return !!this.url && !!this.anonKey; },
};
export const isNative = () => typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.();
export const adminEnabled = () => config.target !== 'android';
