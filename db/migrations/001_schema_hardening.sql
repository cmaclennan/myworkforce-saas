-- 001_schema_hardening.sql
-- Safe schema hardening: updated_at triggers, helpful indexes, and NOT NULLs where appropriate.
-- Review in Supabase SQL Editor before running in production.

begin;

-- 1) updated_at trigger function (idempotent)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2) Attach triggers (idempotent)
-- documents
create trigger documents_set_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

-- reference_documents
create trigger reference_documents_set_updated_at
  before update on public.reference_documents
  for each row execute function public.set_updated_at();

-- staff_profiles
create trigger staff_profiles_set_updated_at
  before update on public.staff_profiles
  for each row execute function public.set_updated_at();

-- time_entries
create trigger time_entries_set_updated_at
  before update on public.time_entries
  for each row execute function public.set_updated_at();

-- training_records
create trigger training_records_set_updated_at
  before update on public.training_records
  for each row execute function public.set_updated_at();

-- 3) Helpful indexes
-- documents
create index if not exists idx_documents_user_created_at on public.documents (user_id, created_at desc);
create index if not exists idx_documents_user_id on public.documents (user_id);

-- reference_documents
create index if not exists idx_reference_docs_visibility on public.reference_documents (visible_to_all, department_specific);

-- staff_profiles
create index if not exists idx_staff_profiles_user_id on public.staff_profiles (user_id);

-- time_entries
create index if not exists idx_time_entries_user_clock_in on public.time_entries (user_id, clock_in desc);

-- training_records
create index if not exists idx_training_records_user_completion on public.training_records (user_id, completion_date desc);

-- 4) Enforce NOT NULL user_id where semantically required
-- NOTE: If any table contains NULL user_id rows, the ALTER will fail. Clean those rows first.
-- You can run SELECT count(*) FROM <table> WHERE user_id IS NULL; prior to applying.
alter table public.documents alter column user_id set not null;
alter table public.time_entries alter column user_id set not null;
alter table public.training_records alter column user_id set not null;
alter table public.staff_profiles alter column user_id set not null;

commit;
