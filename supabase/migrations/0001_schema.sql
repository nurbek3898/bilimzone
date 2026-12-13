-- BilimZone: database schema (stage 1)
-- Run migrations in order: 0001 -> 0002 -> 0003.

-- ---------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------
create type public.user_role as enum ('student', 'teacher', 'admin');
create type public.course_status as enum ('draft', 'pending', 'published', 'rejected');
create type public.course_level as enum ('beginner', 'intermediate', 'advanced');

-- ---------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  bio text,
  role public.user_role not null default 'student',
  preferred_locale text not null default 'uz' check (preferred_locale in ('uz', 'ru', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_uz text not null,
  name_ru text not null,
  name_en text not null,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null check (char_length(title) between 3 and 160),
  description text,
  thumbnail_url text,
  level public.course_level not null default 'beginner',
  language text not null default 'uz' check (language in ('uz', 'ru', 'en')),
  status public.course_status not null default 'draft',
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_teacher_idx on public.courses (teacher_id);
create index courses_category_idx on public.courses (category_id);
create index courses_status_idx on public.courses (status);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text,
  video_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index lessons_course_idx on public.lessons (course_id, position);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (student_id, course_id)
);
create index enrollments_course_idx on public.enrollments (course_id);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);
create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  pass_score integer not null default 70 check (pass_score between 0 and 100),
  created_at timestamptz not null default now()
);
create index quizzes_course_idx on public.quizzes (course_id);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  text text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  position integer not null default 0
);
create index questions_quiz_idx on public.questions (quiz_id, position);

-- Correct answers live in a separate table so students can never read them.
create table public.question_answers (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct_index integer not null check (correct_index >= 0)
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  score integer not null check (score between 0 and 100),
  passed boolean not null,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index quiz_attempts_student_idx on public.quiz_attempts (student_id, quiz_id);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  issued_at timestamptz not null default now(),
  unique (student_id, course_id)
);

-- ---------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger courses_updated_at before update on public.courses
  for each row execute function public.set_updated_at();

-- Creates a profile for every new auth user.
-- SECURITY: the role is taken from sign-up metadata, but only 'teacher' is accepted.
-- Anything else (including 'admin') becomes 'student'. Admins are promoted manually.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_locale text;
begin
  v_role := case
    when new.raw_user_meta_data ->> 'role' = 'teacher' then 'teacher'::public.user_role
    else 'student'::public.user_role
  end;

  v_locale := case
    when new.raw_user_meta_data ->> 'locale' in ('uz', 'ru', 'en') then new.raw_user_meta_data ->> 'locale'
    else 'uz'
  end;

  insert into public.profiles (id, full_name, role, preferred_locale)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), v_role, v_locale);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
