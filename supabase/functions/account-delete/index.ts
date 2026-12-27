import { adminClient, json, preflight, requireUser } from '../_shared/http.ts';

async function removeTree(admin: ReturnType<typeof adminClient>, bucket: string, prefix: string, depth = 0): Promise<void> {
  if (depth > 8) throw new Error('STORAGE_PATH_TOO_DEEP');
  const files: string[] = [];
  const folders: string[] = [];
  let offset = 0;
  for (;;) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, { limit: 100, offset });
    if (error) throw new Error('STORAGE_LIST_FAILED');
    const items = data ?? [];
    for (const item of items) {
      const path = `${prefix}/${item.name}`;
      if (item.id == null) folders.push(path);
      else files.push(path);
    }
    if (items.length < 100) break;
    offset += items.length;
  }
  for (const folder of folders) await removeTree(admin, bucket, folder, depth + 1);
  for (let i = 0; i < files.length; i += 100) {
    const { error } = await admin.storage.from(bucket).remove(files.slice(i, i + 100));
    if (error) throw new Error('STORAGE_DELETE_FAILED');
  }
}

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { user, db } = auth;
  const { data: role } = await db.from('user_roles').select('role').eq('user_id', user.id).maybeSingle();
  if (role?.role === 'super_admin') return json(req, { error: 'ADMIN_CANNOT_SELF_DELETE' }, 403);
  const admin = adminClient();
  try {
    // Remove every page and nested exam recording before deleting the Auth user.
    for (const bucket of ['avatars', 'speaking']) await removeTree(admin, bucket, user.id);
  } catch (e) {
    console.error('account cleanup failed', (e as Error).message);
    return json(req, { error: 'STORAGE_CLEANUP_FAILED' }, 503);
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return json(req, { error: 'DELETE_FAILED' }, 500);
  return json(req, { deleted: true });
});
