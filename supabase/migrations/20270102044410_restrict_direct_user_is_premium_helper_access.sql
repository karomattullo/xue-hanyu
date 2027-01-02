-- The helper accepts an arbitrary user UUID and is intended only for
-- SECURITY DEFINER routines. Authenticated users must not query another
-- learner's premium status directly.
revoke execute on function app.user_is_premium(uuid) from authenticated;
