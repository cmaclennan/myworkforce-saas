-- 003_storage_policies.sql
-- Storage RLS for buckets: documents (private), training (private), references (public read, admin write).
-- Expected object key convention for private buckets: <bucket>/<user_id>/<...>

begin;

-- documents bucket (private)
-- read own or admin
create policy documents_read_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 1 for 10) = 'documents/' and substring(name from 11 for 36)::uuid = auth.uid())
    )
  );

create policy documents_write_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 1 for 10) = 'documents/' and substring(name from 11 for 36)::uuid = auth.uid())
    )
  );

create policy documents_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'documents')
  with check (
    bucket_id = 'documents'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 11 for 36)::uuid = auth.uid())
    )
  );

create policy documents_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'documents'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 11 for 36)::uuid = auth.uid())
    )
  );

-- training bucket (private)
create policy training_read_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'training'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 1 for 9) = 'training/' and substring(name from 10 for 36)::uuid = auth.uid())
    )
  );

create policy training_write_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'training'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 1 for 9) = 'training/' and substring(name from 10 for 36)::uuid = auth.uid())
    )
  );

create policy training_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'training')
  with check (
    bucket_id = 'training'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 10 for 36)::uuid = auth.uid())
    )
  );

create policy training_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'training'
    and (
      public.is_admin(auth.uid())
      or (substring(name from 10 for 36)::uuid = auth.uid())
    )
  );

-- references bucket (public read, admin write)
create policy references_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'references');

create policy references_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'references' and public.is_admin(auth.uid()))
  with check (bucket_id = 'references' and public.is_admin(auth.uid()));

commit;
