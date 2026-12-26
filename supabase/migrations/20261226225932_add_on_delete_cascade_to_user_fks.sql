alter table public.profiles
  drop constraint if exists profiles_id_fkey,
  add constraint profiles_id_fkey
    foreign key (id)
    references auth.users (id)
    on delete cascade;

alter table public.submissions
  drop constraint if exists submissions_user_id_fkey,
  add constraint submissions_user_id_fkey
    foreign key (user_id)
    references public.profiles (id)
    on delete cascade;

alter table public.highscores
  drop constraint if exists highscores_user_id_fkey,
  add constraint highscores_user_id_fkey
    foreign key (user_id)
    references public.profiles (id)
    on delete cascade,
  drop constraint if exists highscores_best_submission_id_fkey,
  add constraint highscores_best_submission_id_fkey
    foreign key (best_submission_id)
    references public.submissions (id)
    on delete set null;
