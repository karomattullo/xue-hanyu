import { json, preflight } from '../_shared/http.ts';
// Public, non-secret integration flags used by the admin tools.
Deno.serve((req) => {
  const pre = preflight(req); if (pre) return pre;
  const env = Deno.env.toObject();
  return json(req, {
    converter: !!(env.CONVERTER_URL && env.CONVERTER_HMAC_SECRET),
    push: !!env.FCM_SERVICE_ACCOUNT_JSON,
  });
});
