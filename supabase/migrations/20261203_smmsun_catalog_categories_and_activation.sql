-- Ensure the complete SMMSUN catalog is visible in the customer catalog.
-- Provider category names are stored verbatim in services.category.
-- This intentionally activates all SMMSUN services because the owner requested the full catalog.
do $$
declare v_provider uuid;
begin
  select id into v_provider from public.providers where lower(name)='smmsun' order by created_at limit 1;
  if v_provider is not null then
    update public.services set is_active=true where provider_id=v_provider;
  end if;
end $$;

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
  v_sort integer;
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
    v_id := nullif(btrim(v_item->>'service'),'');
    if v_id is null then continue; end if;
    v_rate := greatest(0,coalesce(nullif(v_item->>'rate','')::numeric,0));
    v_cost := round(v_rate*p_usd_bdt,4);
    v_profit := case when v_cost <= 200 then 50 when v_cost <= 1000 then 100 else 500 end;
    v_price := round(v_cost+v_profit,4);
    v_min := greatest(1,coalesce(nullif(v_item->>'min','')::integer,1));
    v_max := greatest(v_min,coalesce(nullif(v_item->>'max','')::integer,100000));
    v_sort := greatest(0,coalesce(nullif(v_item->>'sort_order','')::integer,0));
    insert into public.services as current_service(
      name,platform,category,description,price,min_quantity,max_quantity,sort_order,mode,
      provider_id,provider_service_id,is_active,provider_rate,provider_cost_bdt,profit,
      pricing_mode,provider_currency,provider_description
    ) values (
      coalesce(nullif(v_item->>'name',''),'SMMSUN Service '||v_id),
      coalesce(nullif(v_item->>'platform',''),'Other'),
      coalesce(nullif(v_item->>'category',''),'Uncategorized'),
      coalesce(v_item->>'description',''),
      v_price,v_min,v_max,v_sort,'api',v_provider,v_id,true,v_rate,v_cost,v_profit,'auto','USD',v_item->>'description'
    )
    on conflict (provider_id,provider_service_id) where provider_id is not null and provider_service_id is not null
    do update set
      name=excluded.name,
      platform=excluded.platform,
      category=excluded.category,
      description=excluded.description,
      min_quantity=excluded.min_quantity,
      max_quantity=excluded.max_quantity,
      sort_order=excluded.sort_order,
      is_active=true,
      provider_rate=excluded.provider_rate,
      provider_cost_bdt=excluded.provider_cost_bdt,
      profit=case when current_service.pricing_mode='auto' then excluded.profit else public.services.profit end,
      price=case when current_service.pricing_mode='auto' then excluded.price else public.services.price end,
      provider_description=excluded.provider_description;
    v_count := v_count+1;
  end loop;
  return v_count;
end; $$;

grant execute on function public.admin_import_smmsun_services(jsonb,numeric) to authenticated;
