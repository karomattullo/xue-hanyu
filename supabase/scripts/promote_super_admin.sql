-- Run ONCE by the owner in the Supabase SQL editor (service role). Replace the email; never commit real addresses.
update public.user_roles set role = 'super_admin'
 where user_id = (select id from auth.users where email = 'OWNER_EMAIL_HERE');
select u.email, r.role from public.user_roles r join auth.users u on u.id = r.user_id where r.role = 'super_admin';
