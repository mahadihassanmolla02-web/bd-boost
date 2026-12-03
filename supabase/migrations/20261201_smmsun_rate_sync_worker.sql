-- Additive SMMSUN rate-sync worker support. Existing service data and active flags are preserved.
create table if not exists public.smmsun_sync_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status text not null check (status in ('success','failed')),
  services_received integer not null default 0,
  services_updated integer not null default 0,
  usd_bdt_rate numeric(14,6),
  error_message text
);
create index if not exists smmsun_sync_runs_started_at_idx
  on public.smmsun_sync_runs(started_at desc);
alter table public.smmsun_sync_runs enable row level security;
revoke all on public.smmsun_sync_runs from anon, authenticated;
grant all on public.smmsun_sync_runs to service_role;

-- Allow the trusted service-role worker as well as an authenticated admin to run the same guarded RPC.
create or replace function public.admin_sync_smmsun_service_prices(p_services jsonb,p_usd_bdt numeric)
returns integer language plpgsql security definer set search_path=public as $$
declare
  v_item jsonb;
  v_provider uuid;
  v_rate numeric;
  v_cost numeric;
  v_profit numeric;
  v_price numeric;
  v_count integer := 0;
  v_role text := coalesce(auth.role(), '');
begin
  if v_role <> 'service_role' and not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if p_usd_bdt is null or p_usd_bdt <= 0 then raise exception 'Invalid USD/BDT rate'; end if;
  if jsonb_typeof(p_services) <> 'array' then raise exception 'Services must be a JSON array'; end if;
  select id into v_provider from public.providers where lower(name)='smmsun' order by created_at limit 1;
  if v_provider is null then raise exception 'SMMSUN provider not found'; end if;
  for v_item in select value from jsonb_array_elements(coalesce(p_services,'[]'::jsonb)) loop
    if nullif(v_item->>'service','') is null then continue; end if;
    if coalesce(v_item->>'rate','') !~ '^([0-9]+([.][0-9]*)?|[.][0-9]+)$' then continue; end if;
    v_rate := greatest(0,(v_item->>'rate')::numeric);
    v_cost := round(v_rate*p_usd_bdt,4);
    v_profit := case when v_cost <= 200 then 50 when v_cost <= 1000 then 100 else 500 end;
    v_price := round(v_cost+v_profit,4);
    update public.services set
      provider_rate=v_rate,
      provider_cost_bdt=v_cost,
      profit=case when pricing_mode='auto' then v_profit else profit end,
      price=case when pricing_mode='auto' then v_price else price end
    where provider_id=v_provider and provider_service_id=v_item->>'service' and mode='api';
    if found then v_count:=v_count+1; end if;
  end loop;
  return v_count;
end; $$;
revoke all on function public.admin_sync_smmsun_service_prices(jsonb,numeric) from public, anon;
grant execute on function public.admin_sync_smmsun_service_prices(jsonb,numeric) to authenticated, service_role;


create or replace function public.admin_get_smmsun_rate_sync_state()
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_result jsonb;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  select jsonb_build_object(
    'last_synced_at', (select setting_value from public.bdboost_settings where setting_key='smmsun_last_rate_sync_at'),
    'last_sync_count', coalesce((select setting_value::integer from public.bdboost_settings where setting_key='smmsun_last_rate_sync_count'),0),
    'last_sync_status', (select setting_value from public.bdboost_settings where setting_key='smmsun_last_rate_sync_status')
  ) into v_result;
  return coalesce(v_result,'{}'::jsonb);
end; $$;
grant execute on function public.admin_get_smmsun_rate_sync_state() to authenticated;
