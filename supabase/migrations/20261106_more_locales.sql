-- 繁體中文（zh-Hant）と韓国語（ko）を追加したので、プレイ集計の言語の制約を広げる。
-- これを適用する前に新しい言語のWeb版を公開すると、その言語のプレイ記録は制約で弾かれて捨てられる。
begin;
alter table public.play_events drop constraint if exists play_events_locale_check;
alter table public.play_events add constraint play_events_locale_check
  check (locale in ('ja', 'en', 'zh-Hant', 'ko'));
commit;
