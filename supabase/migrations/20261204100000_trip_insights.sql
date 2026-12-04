-- Trip insights: step 5 of the trip form. Free-text insights written by the team
-- after (or during) a trip, plus any number of attached images and PDFs.
--
--   visits.insights             the text
--   public.visit_insight_files  one row per attachment, file in the private
--                               trip-insights bucket at <visit_id>/<uuid>.<ext>
--
-- Admin-only, like the rest of the visit data: RLS via is_active_team_member().

alter table public.visits add column insights text;

create table public.visit_insight_files (
  id            uuid primary key default gen_random_uuid(),
  visit_id      uuid not null references public.visits (id) on delete cascade,
  storage_path  text not null unique,
  file_name     text not null check (length(trim(file_name)) > 0),
  content_type  text not null check (content_type in ('application/pdf', 'image/png', 'image/jpeg', 'image/webp')),
  size_bytes    integer not null check (size_bytes > 0),
  uploaded_by   text,
  created_at    timestamptz not null default now()
);

create index visit_insight_files_visit_id_idx on public.visit_insight_files (visit_id, created_at);

alter table public.visit_insight_files enable row level security;

create policy "active_members_all_visit_insight_files"
on public.visit_insight_files for all to authenticated
using ( (select public.is_active_team_member()) )
with check ( (select public.is_active_team_member()) );

-- ---------------------------------------------------------------------------
-- Storage: private bucket for insight attachments (PDF, PNG, JPEG, WebP; 8 MB,
-- under the 10 MB server-action body limit in next.config.ts)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-insights', 'trip-insights', false, 8388608, array['application/pdf', 'image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "active_members_select_trip_insights"
on storage.objects for select to authenticated
using ( bucket_id = 'trip-insights' and (select public.is_active_team_member()) );

create policy "active_members_insert_trip_insights"
on storage.objects for insert to authenticated
with check ( bucket_id = 'trip-insights' and (select public.is_active_team_member()) );

create policy "active_members_delete_trip_insights"
on storage.objects for delete to authenticated
using ( bucket_id = 'trip-insights' and (select public.is_active_team_member()) );
