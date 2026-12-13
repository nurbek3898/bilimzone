-- Course thumbnails: public read, teachers upload only into their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-thumbnails',
  'course-thumbnails',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "thumbnails: public read"
  on storage.objects for select
  using (bucket_id = 'course-thumbnails');

create policy "thumbnails: teachers upload to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'course-thumbnails'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_teacher()
  );

create policy "thumbnails: owner update"
  on storage.objects for update to authenticated
  using (bucket_id = 'course-thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "thumbnails: owner delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'course-thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);
