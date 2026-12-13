-- BilimZone: Row Level Security, helper functions and server-side logic (stage 1)

-- ---------------------------------------------------------------
-- Helper functions (SECURITY DEFINER avoids recursive RLS checks)
-- ---------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('teacher', 'admin'));
$$;

create function public.is_course_owner(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.courses where id = p_course_id and teacher_id = auth.uid());
$$;

create function public.is_enrolled(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.enrollments where course_id = p_course_id and student_id = auth.uid());
$$;

create function public.is_course_published(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.courses where id = p_course_id and status = 'published');
$$;

create function public.teaches_student(p_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.courses c on c.id = e.course_id
    where e.student_id = p_student_id and c.teacher_id = auth.uid()
  );
$$;

create function public.course_of_lesson(p_lesson_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select course_id from public.lessons where id = p_lesson_id;
$$;

create function public.course_of_quiz(p_quiz_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select course_id from public.quizzes where id = p_quiz_id;
$$;

-- ---------------------------------------------------------------
-- Guard triggers
-- ---------------------------------------------------------------
-- Nobody can change a role through the API except an administrator.
-- (SQL editor / service role have auth.uid() = null and may bootstrap the first admin.)
create function public.prevent_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an administrator can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();

-- Teachers cannot publish or reject their own courses. Only administrators can.
create function public.enforce_course_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.status not in ('draft', 'pending') then
      raise exception 'Only an administrator can set this status';
    end if;
  elsif new.status is distinct from old.status then
    if new.status in ('published', 'rejected') then
      raise exception 'Only an administrator can set this status';
    end if;
  end if;

  return new;
end;
$$;

create trigger courses_enforce_status
  before insert or update on public.courses
  for each row execute function public.enforce_course_status();

-- ---------------------------------------------------------------
-- Enable RLS
-- ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.question_answers enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.certificates enable row level security;

-- ---------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------
create policy "profiles: read own, teachers, own students, admin"
  on public.profiles for select
  using (
    id = auth.uid()
    or role = 'teacher'
    or public.is_admin()
    or public.teaches_student(id)
  );

create policy "profiles: update own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles: admin update"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "profiles: admin delete"
  on public.profiles for delete
  using (public.is_admin());

-- ---------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------
create policy "categories: public read"
  on public.categories for select
  using (true);

create policy "categories: admin insert"
  on public.categories for insert
  with check (public.is_admin());

create policy "categories: admin update"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "categories: admin delete"
  on public.categories for delete
  using (public.is_admin());

-- ---------------------------------------------------------------
-- courses
-- ---------------------------------------------------------------
create policy "courses: read published, own, enrolled, admin"
  on public.courses for select
  using (
    status = 'published'
    or teacher_id = auth.uid()
    or public.is_enrolled(id)
    or public.is_admin()
  );

create policy "courses: teacher insert own"
  on public.courses for insert
  with check (teacher_id = auth.uid() and public.is_teacher());

create policy "courses: teacher update own"
  on public.courses for update
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

create policy "courses: admin update"
  on public.courses for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "courses: teacher delete own"
  on public.courses for delete
  using (teacher_id = auth.uid());

create policy "courses: admin delete"
  on public.courses for delete
  using (public.is_admin());

-- ---------------------------------------------------------------
-- lessons (video links are visible only to enrolled students, the owner and admins)
-- ---------------------------------------------------------------
create policy "lessons: read enrolled, owner, admin"
  on public.lessons for select
  using (public.is_enrolled(course_id) or public.is_course_owner(course_id) or public.is_admin());

create policy "lessons: owner insert"
  on public.lessons for insert
  with check (public.is_course_owner(course_id) or public.is_admin());

create policy "lessons: owner update"
  on public.lessons for update
  using (public.is_course_owner(course_id) or public.is_admin())
  with check (public.is_course_owner(course_id) or public.is_admin());

create policy "lessons: owner delete"
  on public.lessons for delete
  using (public.is_course_owner(course_id) or public.is_admin());

-- Public curriculum for course pages: titles only, no video links.
create view public.course_curriculum as
  select l.id, l.course_id, l.title, l.position, l.duration_seconds
  from public.lessons l
  join public.courses c on c.id = l.course_id
  where c.status = 'published';

grant select on public.course_curriculum to anon, authenticated;

-- ---------------------------------------------------------------
-- enrollments
-- ---------------------------------------------------------------
create policy "enrollments: read own, owner, admin"
  on public.enrollments for select
  using (student_id = auth.uid() or public.is_course_owner(course_id) or public.is_admin());

create policy "enrollments: student enrolls in published course"
  on public.enrollments for insert
  with check (student_id = auth.uid() and public.is_course_published(course_id));

create policy "enrollments: student leaves"
  on public.enrollments for delete
  using (student_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------
-- lesson_progress
-- ---------------------------------------------------------------
create policy "progress: read own, owner, admin"
  on public.lesson_progress for select
  using (
    student_id = auth.uid()
    or public.is_course_owner(public.course_of_lesson(lesson_id))
    or public.is_admin()
  );

create policy "progress: student marks own lesson done"
  on public.lesson_progress for insert
  with check (student_id = auth.uid() and public.is_enrolled(public.course_of_lesson(lesson_id)));

create policy "progress: student unmarks own"
  on public.lesson_progress for delete
  using (student_id = auth.uid());

-- ---------------------------------------------------------------
-- quizzes, questions, question_answers
-- ---------------------------------------------------------------
create policy "quizzes: read enrolled, owner, admin"
  on public.quizzes for select
  using (public.is_enrolled(course_id) or public.is_course_owner(course_id) or public.is_admin());

create policy "quizzes: owner write"
  on public.quizzes for all
  using (public.is_course_owner(course_id) or public.is_admin())
  with check (public.is_course_owner(course_id) or public.is_admin());

create policy "questions: read enrolled, owner, admin"
  on public.questions for select
  using (
    public.is_enrolled(public.course_of_quiz(quiz_id))
    or public.is_course_owner(public.course_of_quiz(quiz_id))
    or public.is_admin()
  );

create policy "questions: owner write"
  on public.questions for all
  using (public.is_course_owner(public.course_of_quiz(quiz_id)) or public.is_admin())
  with check (public.is_course_owner(public.course_of_quiz(quiz_id)) or public.is_admin());

create function public.course_of_question(p_question_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select z.course_id
  from public.questions q
  join public.quizzes z on z.id = q.quiz_id
  where q.id = p_question_id;
$$;

create policy "answers: owner and admin only"
  on public.question_answers for all
  using (public.is_course_owner(public.course_of_question(question_id)) or public.is_admin())
  with check (public.is_course_owner(public.course_of_question(question_id)) or public.is_admin());

-- ---------------------------------------------------------------
-- quiz_attempts (created only through submit_quiz_attempt)
-- ---------------------------------------------------------------
create policy "attempts: read own, owner, admin"
  on public.quiz_attempts for select
  using (
    student_id = auth.uid()
    or public.is_course_owner(public.course_of_quiz(quiz_id))
    or public.is_admin()
  );

-- ---------------------------------------------------------------
-- certificates (created only through issue_certificate)
-- ---------------------------------------------------------------
create policy "certificates: read own or admin"
  on public.certificates for select
  using (student_id = auth.uid() or public.is_admin());

create policy "certificates: admin delete"
  on public.certificates for delete
  using (public.is_admin());

-- ---------------------------------------------------------------
-- Server-side logic
-- ---------------------------------------------------------------

-- Grades a quiz on the server. The client never sees correct answers.
-- p_answers format: {"<question_id>": <selected option index>, ...}
create function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns public.quiz_attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_course uuid;
  v_pass integer;
  v_total integer;
  v_correct integer;
  v_score integer;
  v_attempt public.quiz_attempts;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select course_id, pass_score into v_course, v_pass
  from public.quizzes where id = p_quiz_id;

  if v_course is null then
    raise exception 'Quiz not found';
  end if;

  if not public.is_enrolled(v_course) then
    raise exception 'Not enrolled in this course';
  end if;

  select count(*) into v_total from public.questions where quiz_id = p_quiz_id;
  if v_total = 0 then
    raise exception 'Quiz has no questions';
  end if;

  select count(*) into v_correct
  from public.questions q
  join public.question_answers a on a.question_id = q.id
  where q.quiz_id = p_quiz_id
    and (p_answers ->> q.id::text) is not null
    and (p_answers ->> q.id::text) ~ '^[0-9]+$'
    and (p_answers ->> q.id::text)::integer = a.correct_index;

  v_score := round(v_correct * 100.0 / v_total);

  insert into public.quiz_attempts (quiz_id, student_id, score, passed, answers)
  values (p_quiz_id, auth.uid(), v_score, v_score >= v_pass, p_answers)
  returning * into v_attempt;

  return v_attempt;
end;
$$;

-- Issues a certificate only when every lesson of the course is completed.
create function public.issue_certificate(p_course_id uuid)
returns public.certificates
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer;
  v_done integer;
  v_cert public.certificates;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if not public.is_enrolled(p_course_id) then
    raise exception 'Not enrolled in this course';
  end if;

  select * into v_cert from public.certificates
  where student_id = auth.uid() and course_id = p_course_id;
  if found then
    return v_cert;
  end if;

  select count(*) into v_total from public.lessons where course_id = p_course_id;

  select count(*) into v_done
  from public.lesson_progress lp
  join public.lessons l on l.id = lp.lesson_id
  where lp.student_id = auth.uid() and l.course_id = p_course_id;

  if v_total = 0 or v_done < v_total then
    raise exception 'Course is not completed yet';
  end if;

  insert into public.certificates (student_id, course_id)
  values (auth.uid(), p_course_id)
  returning * into v_cert;

  return v_cert;
end;
$$;

-- Public certificate check by code (returns only non-sensitive fields).
create function public.verify_certificate(p_code text)
returns table (student_name text, course_title text, issued_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select p.full_name, c.title, ce.issued_at
  from public.certificates ce
  join public.profiles p on p.id = ce.student_id
  join public.courses c on c.id = ce.course_id
  where ce.code = p_code;
$$;

-- Landing page numbers (counts only, no personal data).
create function public.platform_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'courses', (select count(*) from public.courses where status = 'published'),
    'students', (select count(*) from public.profiles where role = 'student'),
    'teachers', (select count(*) from public.profiles where role = 'teacher'),
    'lessons', (
      select count(*) from public.lessons l
      join public.courses c on c.id = l.course_id
      where c.status = 'published'
    )
  );
$$;

-- Function permissions
revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public, anon;
revoke all on function public.issue_certificate(uuid) from public, anon;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
grant execute on function public.issue_certificate(uuid) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
grant execute on function public.platform_stats() to anon, authenticated;
