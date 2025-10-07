-- 002_rls_and_helpers.sql
-- Unify admin check and add staff-friendly reference_documents policy.
-- Review in Supabase SQL Editor before running in production.

begin;

-- helper: admin check (case-insensitive)
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable as $$
  select lower(coalesce(u.raw_user_meta_data->>'role','')) = 'admin'
  from auth.users u where u.id = uid
$$;

grant execute on function public.is_admin(uuid) to authenticated, anon;

-- reference_documents: allow staff to read public or their department; admins full
-- existing admin/public policies can remain; this adds department access for staff
create policy reference_documents_select_staff
on public.reference_documents
for select
to authenticated
using (
  is_public = true
  or visible_to_all = true
  or exists (
    select 1 from public.staff_profiles p
    where p.user_id = auth.uid()
      and (department_specific = 'All' or department_specific = p.department)
  )
  or public.is_admin(auth.uid())
);

commit;
