-- Grant the authenticated application role access to the premium helper.
-- A later security migration revokes direct execution because the helper accepts
-- an arbitrary user UUID; privileged application routines continue to use it.
grant execute on function app.user_is_premium(uuid) to authenticated;
