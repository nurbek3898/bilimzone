-- Starter categories (administrators can add, edit and delete them later).
insert into public.categories (slug, name_uz, name_ru, name_en) values
  ('programming', 'Dasturlash', 'Программирование', 'Programming'),
  ('design', 'Dizayn', 'Дизайн', 'Design'),
  ('languages', 'Tillar', 'Языки', 'Languages'),
  ('mathematics', 'Matematika', 'Математика', 'Mathematics'),
  ('business', 'Biznes', 'Бизнес', 'Business'),
  ('science', 'Fan va texnika', 'Наука и техника', 'Science')
on conflict (slug) do nothing;
