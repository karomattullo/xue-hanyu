-- Client roles must never receive structural table privileges through the Data API.
-- RLS governs row access; these privileges are not needed by the browser client.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Keep future public tables equally restricted by default.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM anon, authenticated;
