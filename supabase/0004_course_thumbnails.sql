
-- BilimZone course thumbnails storage

insert into storage.buckets (id, name, public)
values ('course-thumbnails', 'course-thumbnails', true)
on conflict (id) do update
set public = true;

drop policy if exists "Public read course thumbnails"
on storage.objects;

create policy "Public read course thumbnails"
on storage.objects
for select
to public
using (bucket_id = 'course-thumbnails');

drop policy if exists "Authenticated upload course thumbnails"
on storage.objects;

create policy "Authenticated upload course thumbnails"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'course-thumbnails');

drop policy if exists "Owner update course thumbnails"
on storage.objects;

create policy "Owner update course thumbnails"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'course-thumbnails'
  and owner_id = (select auth.uid()::text)
)
with check (
  bucket_id = 'course-thumbnails'
  and owner_id = (select auth.uid()::text)
);

drop policy if exists "Owner delete course thumbnails"
on storage.objects;

create policy "Owner delete course thumbnails"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'course-thumbnails'
  and owner_id = (select auth.uid()::text)
);
