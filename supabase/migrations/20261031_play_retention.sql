-- 熱中度の週次推移（運営ダッシュボード /admin 用）
--
-- 演出の公開前後を比べるための集計。新しいイベントは増やさず、既存の play_events から計算する。
-- 週は月曜始まり（日本時間）。admin_play_stats() と同じく service_role のみ実行できる。
begin;

create or replace function public.admin_play_retention()
returns jsonb
language sql
stable
set search_path = public
as $$
with ev as (
  select device_id, event, created_at,
    (created_at at time zone 'Asia/Tokyo')::date as day
  from play_events
  where created_at >= now() - interval '70 days'
),
finishes as (
  select f.day,
    exists (
      select 1 from ev s
      where s.device_id = f.device_id and s.event = 'start'
        and s.created_at > f.created_at
        and s.created_at <= f.created_at + interval '10 minutes'
    ) as retried
  from ev f where f.event = 'finish'
),
-- 30分以上あいたら別のセッションとして数える
starts as (
  select day, created_at,
    lag(created_at) over (partition by device_id order by created_at) as prev
  from ev where event = 'start'
),
active as (select distinct device_id, day from ev where event = 'start'),
next_day as (
  select a.day,
    exists (select 1 from active b where b.device_id = a.device_id and b.day = a.day + 1) as returned
  from active a
  where a.day < (now() at time zone 'Asia/Tokyo')::date
),
weeks as (
  select distinct date_trunc('week', day)::date as week from ev
)
select coalesce(jsonb_agg(jsonb_build_object(
  'week', w.week,
  'finishes', (select count(*) from finishes f where date_trunc('week', f.day)::date = w.week),
  'retries', (select count(*) from finishes f where date_trunc('week', f.day)::date = w.week and f.retried),
  'plays', (select count(*) from starts s where date_trunc('week', s.day)::date = w.week),
  'sessions', (select count(*) from starts s where date_trunc('week', s.day)::date = w.week
    and (s.prev is null or s.created_at - s.prev >= interval '30 minutes')),
  'active_days', (select count(*) from next_day d where date_trunc('week', d.day)::date = w.week),
  'returned', (select count(*) from next_day d where date_trunc('week', d.day)::date = w.week and d.returned)
) order by w.week desc), '[]')
from weeks w;
$$;

revoke execute on function public.admin_play_retention() from public, anon, authenticated;
grant execute on function public.admin_play_retention() to service_role;

commit;
