-- BD BOOST database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create type public.app_role as enum ('customer','admin');
create type public.order_status as enum ('Pending','Processing','Completed','Cancelled','Refunded');
create type public.order_mode as enum ('manual','api');
create type public.deposit_status as enum ('Pending','Approved','Rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role public.app_role not null default 'customer',
  balance numeric(12,2) not null default 0 check (balance >= 0),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

create table public.providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  api_url text not null,
  encrypted_api_key text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id),
  name text not null,
  platform text not null,
  category text not null default 'Promotion',
  description text,
  price numeric(12,2) not null check (price >= 0),
  min_quantity int not null default 1 check (min_quantity > 0),
  max_quantity int not null default 10 check (max_quantity >= min_quantity),
  mode public.order_mode not null default 'manual',
  provider_id uuid references public.providers(id),
  provider_service_id text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  service_id uuid not null references public.services(id),
  quantity int not null check (quantity > 0),
  target_url text not null,
  charge numeric(12,2) not null check (charge >= 0),
  status public.order_status not null default 'Pending',
  mode public.order_mode not null default 'manual',
  provider_order_id text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  order_id uuid references public.orders(id),
  amount numeric(12,2) not null,
  entry_type text not null check (entry_type in ('deposit','order_charge','refund','adjustment')),
  description text,
  created_at timestamptz not null default now()
);

create table public.deposit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  method text not null check (method in ('bKash','Nagad','Rocket')),
  amount numeric(12,2) not null check (amount > 0),
  transaction_id text not null,
  sender_number text,
  status public.deposit_status not null default 'Pending',
  admin_note text,
  created_at timestamptz not null default now(),
  unique(method, transaction_id)
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  subject text not null,
  message text not null,
  status text not null default 'Open',
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null,
  type text not null,
  reference_id uuid,
  note text,
  created_at timestamptz not null default now()
);

-- Create a profile automatically when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,email,full_name)
  values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Keep order creation, wallet debit and ledger write in one transaction.
create or replace function public.create_order(p_service_id uuid,p_quantity int,p_target_url text)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_service public.services;
  v_profile public.profiles;
  v_charge numeric(12,2);
  v_order public.orders;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_target_url !~ '^https?://' then raise exception 'A valid target URL is required'; end if;
  select * into v_service from public.services where id=p_service_id and is_active=true;
  if not found then raise exception 'Service unavailable'; end if;
  if p_quantity < v_service.min_quantity or p_quantity > v_service.max_quantity then
    raise exception 'Quantity outside allowed range';
  end if;
  v_charge := round(v_service.price * p_quantity,2);
  select * into v_profile from public.profiles where id=v_user for update;
  if v_profile.balance < v_charge then raise exception 'Insufficient balance'; end if;
  update public.profiles set balance=balance-v_charge where id=v_user;
  insert into public.orders(user_id,service_id,quantity,target_url,charge,mode)
  values(v_user,p_service_id,p_quantity,p_target_url,v_charge,v_service.mode) returning * into v_order;
  insert into public.ledger(user_id,order_id,amount,entry_type,description)
  values(v_user,v_order.id,-v_charge,'order_charge','Order charge');
  return v_order;
end; $$;

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.providers enable row level security;
alter table public.services enable row level security;
alter table public.orders enable row level security;
alter table public.ledger enable row level security;
alter table public.deposit_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.transactions enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;

-- Prevent customers from changing privileged wallet/role fields through the client.
create or replace function public.protect_profile_privileged_fields()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    if new.role is distinct from old.role or new.balance is distinct from old.balance then
      raise exception 'You cannot change your role or wallet balance';
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists protect_profile_privileged_fields on public.profiles;
create trigger protect_profile_privileged_fields
before update on public.profiles
for each row execute function public.protect_profile_privileged_fields();

create policy "profile read own or admin" on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy "profile update own safe fields" on public.profiles for update to authenticated using(id=auth.uid() or public.is_admin()) with check(id=auth.uid() or public.is_admin());
create policy "services visible active" on public.services for select to authenticated using(is_active=true or public.is_admin());
create policy "services admin manage" on public.services for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "categories visible active" on public.categories for select to authenticated using(is_active=true or public.is_admin());
create policy "categories admin manage" on public.categories for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "orders read own or admin" on public.orders for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "orders admin update" on public.orders for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "ledger read own or admin" on public.ledger for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "deposit read own or admin" on public.deposit_requests for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "deposit create own" on public.deposit_requests for insert to authenticated with check(user_id=auth.uid());
create policy "deposit admin update" on public.deposit_requests for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "tickets read own or admin" on public.support_tickets for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy "tickets create own" on public.support_tickets for insert to authenticated with check(user_id=auth.uid());
create policy "tickets admin update" on public.support_tickets for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "transactions read own or admin" on public.transactions for select to authenticated using(user_id=auth.uid() or public.is_admin());

-- Do NOT expose providers table or provider credentials to clients.
revoke all on public.providers from anon, authenticated;
grant select,insert,update,delete on public.providers to service_role;

grant execute on function public.create_order(uuid,int,text) to authenticated;

-- IMPORTANT: after creating your account, set your own role to admin from SQL Editor:
-- update public.profiles set role='admin' where email='YOUR_ADMIN_EMAIL';
-- The trigger above blocks customers from changing their own role or balance.
