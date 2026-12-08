-- ArthoVerse — per-post view counts: deduped counting (1 Dec 2026).
--
-- RUN THIS FIRST, in the Supabase SQL Editor (production project), BEFORE
-- deploying the code that calls increment_post_view() / total_post_views().
-- Do NOT run it via the app: no service key is available locally, and the
-- app never runs migrations. Safe to run as-is, in one go; every statement
-- is idempotent (IF NOT EXISTS / CREATE OR REPLACE).
--
-- What it creates:
--   * public.post_view_events — one row per (post, viewer-hash) per 24 h
--     window, used ONLY for dedupe. Never read for display, never summed,
--     never exposed publicly. No policies on purpose (see 3.1e below).
--   * idx_posts_view_count — so "Most Read" (ORDER BY view_count) is cheap.
--   * increment_post_view(p_slug, p_viewer_hash) — SECURITY DEFINER RPC:
--     dedupe check + atomic increment in one transaction. Only published
--     posts can be counted. Returns (view_count, counted).
--   * total_post_views() — exact all-time total over published posts.
-- Existing view_count history is NOT reset by this script (see patch §8:
-- reset is a user decision, not taken here).

-- 3.1a  Dedupe table: one row per (post, viewer-hash) per 24 h window.
--        Never read for display. Pruned automatically (see 3.1d).
create table if not exists public.post_view_events (
  id bigint generated always as identity primary key,
  post_slug text not null,
  viewer_hash text not null,
  viewed_at timestamptz not null default now()
);
create index if not exists idx_post_view_events_slug_hash
  on public.post_view_events (post_slug, viewer_hash, viewed_at desc);
create index if not exists idx_post_view_events_viewed_at
  on public.post_view_events (viewed_at);

-- 3.1b  Index so "Most Read" ordering is cheap (312 posts now, grows).
create index if not exists idx_posts_view_count
  on public.posts (view_count desc);

-- 3.1c  Backfill safety: any NULL view_count becomes 0 (column is INT DEFAULT 0,
--        so this should be a no-op; run it once to be sure).
update public.posts set view_count = 0 where view_count is null;

-- 3.1d  Atomic, deduped increment. SECURITY DEFINER so the anon key can never
--        call it directly with a forged slug — only the API route (service role)
--        invokes it. Returns the new total, and whether this call counted.
create or replace function public.increment_post_view(
  p_slug text,
  p_viewer_hash text
)
returns table (view_count int, counted boolean)
language plpgsql
security definer
as $$
declare
  v_post_id uuid;
  v_count int;
  v_counted boolean := false;
begin
  -- Resolve slug -> id; only published posts can be counted.
  select id into v_post_id from public.posts
    where slug = p_slug and status = 'published';
  if v_post_id is null then
    raise exception 'post not found: %', p_slug;
  end if;

  -- Dedupe: same viewer hash for this post within the last 24 hours?
  if not exists (
    select 1 from public.post_view_events
    where post_slug = p_slug
      and viewer_hash = p_viewer_hash
      and viewed_at > now() - interval '24 hours'
  ) then
    insert into public.post_view_events (post_slug, viewer_hash)
    values (p_slug, p_viewer_hash);
    -- Atomic increment: no read-then-write race.
    update public.posts set view_count = view_count + 1
      where id = v_post_id;
    v_counted := true;
  end if;

  select p.view_count into v_count from public.posts where id = v_post_id;
  return query select v_count, v_counted;
end;
$$;

-- 3.2 total-views function (used by getTotalViews() in src/lib/db.ts and by
-- GET /api/posts/top?total=true, the traffic-report source).
create or replace function public.total_post_views()
returns bigint language sql security definer as
$$ select coalesce(sum(view_count), 0)::bigint from public.posts where status = 'published'; $$;

-- 3.1e  RLS: keep the existing posture. No public INSERT/UPDATE/DELETE on
--        either table. post_view_events has NO public SELECT either (hashes
--        must never leak). The RPC runs as definer and bypasses RLS.
alter table public.post_view_events enable row level security;
-- No policies are created on post_view_events on purpose: with RLS enabled
-- and zero policies, anon/authenticated get no access; only the service
-- role (via the API route) and the SECURITY DEFINER function can touch it.
-- Do NOT add a public policy here. posts.* policies are unchanged.

-- 3.1f  Prune dedupe rows older than 7 days (keeps the table tiny).
--        Run manually, or as a weekly Supabase pg_cron job if pg_cron is enabled:
--        select cron.schedule('prune-post-view-events', '0 3 * * 0',
--        $$ delete from public.post_view_events where viewed_at < now() - interval '7 days' $$);
delete from public.post_view_events where viewed_at < now() - interval '7 days';

-- Verify in SQL Editor after running (expect: table exists, 0 rows initially,
-- both functions exist):
--   select count(*) as events_now from public.post_view_events;  -- expect 0
--   select slug, view_count from public.posts order by view_count desc limit 5;
