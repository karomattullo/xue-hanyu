-- Remove default PUBLIC/anon invocation rights from internal helper functions.
-- Authenticated grants explicitly assigned by earlier migrations are preserved.
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA app FROM PUBLIC, anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA app REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon;