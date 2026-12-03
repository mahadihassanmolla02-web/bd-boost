-- BD BOOST SMMSUN integration migration (additive; does not drop existing data)
create extension if not exists pgcrypto;
alter type public.order_status add value if not exists 'Partial';

alter table public.services
  add column if not exists provider_rate numeric(14,6),
  add column if not exists provider_cost_bdt numeric(14,4),
  add column if not exists profit numeric(14,4),
  add column if not exists pricing_mode text not null default 'manual',
  add column if not exists provider_currency text not null default 'USD',
  add column if not exists provider_description text;

update public.services
set pricing_mode = case when mode = 'api' then 'auto' else 'manual' end
where pricing_mode = 'manual' and mode = 'api';

alter table public.services
  drop constraint if exists services_pricing_mode_check;
alter table public.services
  add constraint services_pricing_mode_check check (pricing_mode in ('auto','manual'));

create unique index if not exists services_provider_service_unique
  on public.services(provider_id, provider_service_id)
  where provider_id is not null and provider_service_id is not null;

alter table public.orders
  add column if not exists provider_cost numeric(14,4),
  add column if not exists provider_status text,
  add column if not exists provider_submitted_at timestamptz,
  add column if not exists provider_last_checked_at timestamptz,
  add column if not exists provider_start_count text,
  add column if not exists provider_charge numeric(14,4),
  add column if not exists dispatch_attempts integer not null default 0,
  add column if not exists dispatch_error text,
  add column if not exists dispatch_state text not null default 'not_started',
  add column if not exists provider_response jsonb;

create table if not exists public.bdboost_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now()
);
insert into public.bdboost_settings(setting_key,setting_value)
values ('usd_bdt_rate','125.416')
on conflict(setting_key) do nothing;
alter table public.bdboost_settings enable row level security;

-- Ensure SMMSUN provider record exists, but keep it disabled until owner enables services.
insert into public.providers(name,api_url,is_active)
select 'SMMSUN','https://my.smmsun.com/api/v2',false
where not exists (select 1 from public.providers where lower(name)='smmsun');


-- Permit only the trusted create_order RPC to debit a customer's wallet.
create or replace function public.protect_profile_privileged_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and not public.is_admin()
     and coalesce(current_setting('bdboost.allow_wallet_change',true),'off') <> 'on' then
    if new.role is distinct from old.role or new.balance is distinct from old.balance then
      raise exception 'You cannot change your role or wallet balance';
    end if;
  end if;
  return new;
end; $$;

-- Charge API services per 1,000 units; manual services retain the old per-unit rule.
create or replace function public.create_order(p_service_id uuid,p_quantity int,p_target_url text)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_service public.services;
  v_profile public.profiles;
  v_charge numeric(12,2);
  v_cost numeric(14,4);
  v_is_smmsun boolean := false;
  v_provider_active boolean := false;
  v_order public.orders;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_target_url !~ '^https?://' then raise exception 'A valid target URL is required'; end if;
  select * into v_service from public.services where id=p_service_id and is_active=true;
  if not found then raise exception 'Service unavailable'; end if;
  if p_quantity < v_service.min_quantity or p_quantity > v_service.max_quantity then
    raise exception 'Quantity outside allowed range';
  end if;
  if v_service.mode='api' and v_service.provider_id is not null then
    select lower(name)='smmsun',is_active into v_is_smmsun,v_provider_active from public.providers where id=v_service.provider_id;
  end if;
  if coalesce(v_is_smmsun,false) and not coalesce(v_provider_active,false) then raise exception 'SMMSUN provider is disabled by admin'; end if;
  if coalesce(v_is_smmsun,false) then
    v_charge := round((v_service.price * p_quantity) / 1000.0,2);
    v_cost := round((coalesce(v_service.provider_cost_bdt,0) * p_quantity) / 1000.0,4);
  else
    -- Keep legacy A2Z and manual service charging unchanged.
    v_charge := round(v_service.price * p_quantity,2);
    v_cost := 0;
  end if;
  select * into v_profile from public.profiles where id=v_user for update;
  if not found then raise exception 'Profile not found'; end if;
  if v_profile.balance < v_charge then raise exception 'Insufficient balance'; end if;
  perform set_config('bdboost.allow_wallet_change','on',true);
  update public.profiles set balance=balance-v_charge where id=v_user;
  insert into public.orders(user_id,service_id,quantity,target_url,charge,mode,provider_cost)
  values(v_user,p_service_id,p_quantity,p_target_url,v_charge,v_service.mode,v_cost) returning * into v_order;
  insert into public.ledger(user_id,order_id,amount,entry_type,description)
  values(v_user,v_order.id,-v_charge,'order_charge','Order charge');
  return v_order;
end; $$;

-- Admin-only SMMSUN import. New services are inactive by default; existing active flags are preserved.
create or replace function public.admin_import_smmsun_services(p_services jsonb,p_usd_bdt numeric)
returns integer language plpgsql security definer set search_path=public as $$
declare
  v_admin boolean;
  v_provider uuid;
  v_item jsonb;
  v_rate numeric;
  v_cost numeric;
  v_profit numeric;
  v_price numeric;
  v_min integer;
  v_max integer;
  v_count integer := 0;
  v_id text;
begin
  select public.is_admin() into v_admin;
  if not coalesce(v_admin,false) then raise exception 'Admin access required'; end if;
  if p_usd_bdt is null or p_usd_bdt <= 0 then raise exception 'Invalid USD/BDT rate'; end if;
  select id into v_provider from public.providers where lower(name)='smmsun' order by created_at limit 1;
  if v_provider is null then
    insert into public.providers(name,api_url,is_active) values('SMMSUN','https://my.smmsun.com/api/v2',false) returning id into v_provider;
  end if;
  for v_item in select value from jsonb_array_elements(coalesce(p_services,'[]'::jsonb)) loop
    v_id := nullif(v_item->>'service','');
    if v_id is null then continue; end if;
    v_rate := greatest(0,coalesce(nullif(v_item->>'rate','')::numeric,0));
    v_cost := round(v_rate*p_usd_bdt,4);
    v_profit := case when v_cost <= 200 then 50 when v_cost <= 1000 then 100 else 500 end;
    v_price := round(v_cost+v_profit,4);
    v_min := greatest(1,coalesce(nullif(v_item->>'min','')::integer,1));
    v_max := greatest(v_min,coalesce(nullif(v_item->>'max','')::integer,100000));
    insert into public.services as current_service(
      name,platform,category,description,price,min_quantity,max_quantity,mode,
      provider_id,provider_service_id,is_active,provider_rate,provider_cost_bdt,profit,
      pricing_mode,provider_currency,provider_description
    ) values (
      coalesce(nullif(v_item->>'name',''),'SMMSUN Service '||v_id),
      coalesce(nullif(v_item->>'platform',''),'Other'),
      coalesce(nullif(v_item->>'category',''),'Promotion'),
      coalesce(v_item->>'description',''),
      v_price,v_min,v_max,'api',v_provider,v_id,false,v_rate,v_cost,v_profit,'auto','USD',v_item->>'description'
    )
    on conflict (provider_id,provider_service_id) where provider_id is not null and provider_service_id is not null
    do update set
      name=excluded.name, platform=excluded.platform, category=excluded.category,
      description=excluded.description, min_quantity=excluded.min_quantity,
      max_quantity=excluded.max_quantity, provider_rate=excluded.provider_rate,
      provider_cost_bdt=excluded.provider_cost_bdt,
      profit=case when current_service.pricing_mode='auto' then excluded.profit else public.services.profit end,
      price=case when current_service.pricing_mode='auto' then excluded.price else public.services.price end,
      provider_description=excluded.provider_description;
    v_count := v_count+1;
  end loop;
  return v_count;
end; $$;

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
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  if p_usd_bdt is null or p_usd_bdt <= 0 then raise exception 'Invalid USD/BDT rate'; end if;
  select id into v_provider from public.providers where lower(name)='smmsun' order by created_at limit 1;
  if v_provider is null then raise exception 'SMMSUN provider not found'; end if;
  for v_item in select value from jsonb_array_elements(coalesce(p_services,'[]'::jsonb)) loop
    v_rate := greatest(0,coalesce(nullif(v_item->>'rate','')::numeric,0));
    v_cost := round(v_rate*p_usd_bdt,4);
    v_profit := case when v_cost <= 200 then 50 when v_cost <= 1000 then 100 else 500 end;
    v_price := round(v_cost+v_profit,4);
    update public.services set
      provider_rate=v_rate,provider_cost_bdt=v_cost,
      profit=case when pricing_mode='auto' then v_profit else profit end,
      price=case when pricing_mode='auto' then v_price else price end
    where provider_id=v_provider and provider_service_id=v_item->>'service';
    if found then v_count:=v_count+1; end if;
  end loop;
  return v_count;
end; $$;

-- Atomically reserve a single dispatch attempt. Only service-role callers should execute this RPC.
create or replace function public.claim_smmsun_dispatch(p_order_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_order public.orders; v_service public.services;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if v_order.mode <> 'api' then raise exception 'Not an API order'; end if;
  if v_order.provider_order_id is not null then
    return jsonb_build_object('already_submitted',true,'provider_order_id',v_order.provider_order_id);
  end if;
  if v_order.status in ('Refunded','Cancelled','Completed') then raise exception 'Order is not dispatchable'; end if;
  if v_order.dispatch_state in ('sending','unknown') then raise exception 'Dispatch state is uncertain; admin reconciliation required'; end if;
  if v_order.dispatch_state='failed' and v_order.dispatch_attempts >= 3 then raise exception 'Dispatch retry limit reached'; end if;
  select * into v_service from public.services where id=v_order.service_id;
  if v_service.provider_service_id is null or v_service.provider_id is null then raise exception 'Provider service mapping missing'; end if;
  update public.orders set dispatch_state='sending',dispatch_attempts=dispatch_attempts+1,dispatch_error=null,updated_at=now()
  where id=p_order_id returning * into v_order;
  return jsonb_build_object('order',to_jsonb(v_order),'service',to_jsonb(v_service));
end; $$;

revoke all on function public.claim_smmsun_dispatch(uuid) from public,anon,authenticated;
grant execute on function public.claim_smmsun_dispatch(uuid) to service_role;

grant execute on function public.admin_import_smmsun_services(jsonb,numeric) to authenticated;
grant execute on function public.admin_sync_smmsun_service_prices(jsonb,numeric) to authenticated;

alter table public.orders
  add column if not exists provider_refund_amount numeric(14,2) not null default 0,
  add column if not exists provider_remains numeric(14,4);

-- Service-role-only, idempotent settlement for explicit provider rejection/cancellation/partial completion.
create or replace function public.settle_smmsun_order_refund(p_order_id uuid,p_refund_amount numeric,p_reason text)
returns numeric language plpgsql security definer set search_path=public as $$
declare v_order public.orders; v_refund numeric(14,2); v_profile uuid;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if v_order.status='Refunded' then return 0; end if;
  v_refund := greatest(0,least(v_order.charge-v_order.provider_refund_amount,round(coalesce(p_refund_amount,0),2)-v_order.provider_refund_amount));
  if v_refund <= 0 then return 0; end if;
  update public.profiles set balance=balance+v_refund where id=v_order.user_id;
  insert into public.ledger(user_id,order_id,amount,entry_type,description)
    values(v_order.user_id,v_order.id,v_refund,'refund',coalesce(p_reason,'SMMSUN refund'));
  insert into public.transactions(user_id,amount,type,reference_id,note)
    values(v_order.user_id,v_refund,'refund',v_order.id,coalesce(p_reason,'SMMSUN refund'));
  update public.orders set provider_refund_amount=provider_refund_amount+v_refund,
    status=case when provider_refund_amount+v_refund >= charge then 'Refunded'::public.order_status else status end,
    updated_at=now()
    where id=p_order_id;
  return v_refund;
end; $$;
revoke all on function public.settle_smmsun_order_refund(uuid,numeric,text) from public,anon,authenticated;
grant execute on function public.settle_smmsun_order_refund(uuid,numeric,text) to service_role;

create or replace function public.admin_get_usd_bdt_rate()
returns numeric language plpgsql security definer set search_path=public as $$
declare v_rate numeric;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  select setting_value::numeric into v_rate from public.bdboost_settings where setting_key='usd_bdt_rate';
  return coalesce(v_rate,125.416);
end; $$;
create or replace function public.admin_save_usd_bdt_rate(p_rate numeric)
returns numeric language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  if p_rate is null or p_rate<=0 then raise exception 'Invalid exchange rate'; end if;
  insert into public.bdboost_settings(setting_key,setting_value,updated_at)
  values('usd_bdt_rate',p_rate::text,now())
  on conflict(setting_key) do update set setting_value=excluded.setting_value,updated_at=now();
  return p_rate;
end; $$;
grant execute on function public.admin_get_usd_bdt_rate() to authenticated;
grant execute on function public.admin_save_usd_bdt_rate(numeric) to authenticated;

create or replace function public.admin_get_smmsun_provider_state()
returns boolean language plpgsql security definer set search_path=public as $$
declare v_active boolean;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  select is_active into v_active from public.providers where lower(name)='smmsun' order by created_at limit 1;
  return coalesce(v_active,false);
end; $$;
create or replace function public.admin_set_smmsun_provider_active(p_active boolean)
returns boolean language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  update public.providers set is_active=coalesce(p_active,false) where lower(name)='smmsun';
  if not found then raise exception 'SMMSUN provider row not found'; end if;
  return p_active;
end; $$;
grant execute on function public.admin_get_smmsun_provider_state() to authenticated;
grant execute on function public.admin_set_smmsun_provider_active(boolean) to authenticated;
