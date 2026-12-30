create table analytics_events(id uuid primary key default gen_random_uuid(),event_name text not null,anonymous_id uuid,ai_platform text,replay_id text,event_id uuid not null unique,created_at timestamptz default now());
create index on analytics_events(event_name);
create index on analytics_events(created_at);
create unique index on analytics_events(event_name,replay_id) where replay_id is not null;
alter table analytics_events enable row level security;
create function public_stats() returns json language sql stable as $$
select json_build_object('cta_clicks',count(*) filter(where event_name='get_wrapped_clicked'),'prompts_copied',count(*) filter(where event_name='prompt_copied'),'reports_submitted',count(*) filter(where event_name='report_submitted'),'wrapped_generated',count(*) filter(where event_name='wrapped_generated'),'wrapped_shared',count(*) filter(where event_name='wrapped_shared')) from analytics_events $$;
grant usage on schema public to service_role;
grant all on table public.analytics_events to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke all on function public.public_stats() from public, anon, authenticated;
grant execute on function public.public_stats() to service_role;
