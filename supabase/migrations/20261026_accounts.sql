-- Googleログイン（Supabase Auth）用のアカウントまわり。
--
-- ・profiles        … ログインした人のプレイヤー名。名前は大文字小文字を区別せず早い者勝ちで本人専用
-- ・user_progress   … 端末間で引き継ぐ記録（プレイ履歴・最高スコア・修了レッスン）
-- ・scores.user_id  … ログイン中に登録したスコアの持ち主。クライアントからは書き換えられない
-- ・name_claimed_by_other() … 他人が確保した名前か。匿名のままでは profiles を読めないので関数で判定する
--
-- Supabase の SQL Editor で実行する。何度実行しても同じ結果になる。
begin;

-- ==================== プロフィール ====================
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  player_name text not null check (char_length(btrim(player_name)) between 1 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_player_name_key on public.profiles (lower(btrim(player_name)));

alter table public.profiles enable row level security;
drop policy if exists "本人のプロフィールを参照" on public.profiles;
create policy "本人のプロフィールを参照" on public.profiles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "本人のプロフィールを作成" on public.profiles;
create policy "本人のプロフィールを作成" on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "本人のプロフィールを更新" on public.profiles;
create policy "本人のプロフィールを更新" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ==================== 引き継ぐ記録 ====================
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  history jsonb not null default '[]'::jsonb,
  best_score integer not null default 0,
  lessons_done text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;
drop policy if exists "本人の記録を参照" on public.user_progress;
create policy "本人の記録を参照" on public.user_progress
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "本人の記録を作成" on public.user_progress;
create policy "本人の記録を作成" on public.user_progress
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "本人の記録を更新" on public.user_progress;
create policy "本人の記録を更新" on public.user_progress
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 更新日時はサーバーで決める
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists touch_updated_at on public.profiles;
create trigger touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();
drop trigger if exists touch_updated_at on public.user_progress;
create trigger touch_updated_at before update on public.user_progress
for each row execute function public.touch_updated_at();

-- ==================== 名前の確保 ====================
-- security definer：RLSを越えて profiles を見るが、返すのは真偽だけ
create or replace function public.name_claimed_by_other(name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where lower(btrim(p.player_name)) = lower(btrim(name))
      and p.user_id is distinct from auth.uid()
  );
$$;
revoke all on function public.name_claimed_by_other(text) from public;
grant execute on function public.name_claimed_by_other(text) to anon, authenticated;

-- ==================== スコア ====================
alter table public.scores add column if not exists user_id uuid references auth.users (id) on delete cascade;
create index if not exists scores_user_id_idx on public.scores (user_id);

-- user_id は送られてきた値を使わず、常にログイン中の本人（未ログインなら null）にする
create or replace function public.set_score_owner() returns trigger
language plpgsql set search_path = public as $$
begin
  new.user_id := auth.uid();
  return new;
end;
$$;
drop trigger if exists set_score_owner on public.scores;
create trigger set_score_owner before insert on public.scores
for each row execute function public.set_score_owner();

-- INSERT のポリシーは OR で効くので、既存のものは名前に関係なくすべて外してから作り直す。
-- ALL のポリシーは参照（ランキング表示）も兼ねるので触らない。残っていたら最後の確認で見つける
do $$
declare pol record;
begin
  for pol in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'scores' and cmd = 'INSERT'
  loop
    execute format('drop policy %I on public.scores', pol.policyname);
  end loop;
end;
$$;
create policy "確保されていない名前ならスコアを登録可" on public.scores
  for insert to anon, authenticated
  with check (not public.name_claimed_by_other(player_name));

commit;

-- 確認用：INSERT が上の1件だけで、ALL のポリシーが無いこと（あると名前の保護が効かない）
select policyname, cmd, roles from pg_policies where schemaname = 'public' and tablename = 'scores' order by cmd;
