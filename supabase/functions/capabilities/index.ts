import { json, preflight } from '../_shared/http.ts';
import { describe } from '../_shared/ai/providers.ts';

// Public, non-secret. Tells the UI which integrations are configured so it can show an honest "unavailable" state.
Deno.serve((req) => {
  const pre = preflight(req); if (pre) return pre;
  const env = Deno.env.toObject(); const d = describe(env);
  return json(req, {
    ai: d.chat.configured, chat: d.chat.configured, stt: d.stt.configured, tts: d.tts.configured,
    converter: !!(env.CONVERTER_URL && env.CONVERTER_HMAC_SECRET), push: !!env.FCM_SERVICE_ACCOUNT_JSON,
    speech: d.stt.configured,
    providers: d, // provider names and model ids only, never credentials
  });
});
