begin;
create table public.transfer_settings (
 id integer primary key check(id=1), account text not null check(length(trim(account)) between 6 and 250)
);
alter table public.transfer_settings enable row level security;
revoke all on public.transfer_settings from anon, authenticated;
grant select,insert on public.transfer_settings to authenticated;
grant select on public.transfer_settings to service_role;
create policy account_admin on public.transfer_settings for all to authenticated using(public.is_catalog_admin()) with check(public.is_catalog_admin());
create table public.transfer_orders (
 id uuid primary key, created_at timestamptz not null default now(), expires_at timestamptz not null,
 contact jsonb not null, items jsonb not null, total numeric(12,2) not null check(total>0),
 status_token uuid not null default gen_random_uuid(),
 payment text not null default 'pending' check(payment in ('pending','paid','cancelled','expired')),
 delivery text not null default 'pending', tracking text, paid_at timestamptz
);
create table public.shop_exceptions(day date primary key, schedule text not null check(schedule in ('closed','morning','full')));
create table public.transfer_holds (
 order_id uuid references public.transfer_orders on delete cascade,
 product_id uuid not null references public.products,
 variant_id uuid references public.product_variants,
 sku text not null, primary key(order_id,sku)
);
alter table public.transfer_holds enable row level security;
revoke all on public.transfer_holds from anon, authenticated;
grant select on public.transfer_orders to service_role;
alter table public.shop_exceptions enable row level security;
alter table public.transfer_orders enable row level security;
revoke all on public.transfer_orders, public.shop_exceptions from anon,authenticated;
grant select on public.transfer_orders to authenticated;
grant select,insert,update,delete on public.shop_exceptions to authenticated;
create policy orders_admin on public.transfer_orders for select to authenticated using(public.is_catalog_admin());
create policy calendar_admin on public.shop_exceptions for all to authenticated using(public.is_catalog_admin()) with check(public.is_catalog_admin());

create function public.transfer_deadline(start_time timestamptz) returns timestamptz
language plpgsql stable set search_path='' as $$
declare
 t timestamp := start_time at time zone 'America/Argentina/Mendoza';
 d date := t::date;
 remaining interval := interval '24 hours';
 hours text;
 slot int;
 finish timestamp;
begin
 for i in 1..366 loop
   select schedule into hours from public.shop_exceptions where day=d;
   hours := coalesce(hours,case extract(isodow from d) when 7 then 'closed' when 6 then 'morning' else 'full' end);
   for slot in 1..2 loop
     exit when hours='closed' or (slot=2 and hours='morning');
     t := greatest(t,d + case slot when 1 then time '08:00' else time '15:00' end);
     finish := d + case slot when 1 then time '13:00' else time '20:00' end;
     if finish > t then
       if finish-t >= remaining then return (t+remaining) at time zone 'America/Argentina/Mendoza'; end if;
       remaining := remaining-(finish-t);
     end if;
   end loop;
   d := d+1;
 end loop;
 raise exception 'Calendario sin disponibilidad';
end $$;

-- stock representa unidades disponibles. La reserva se convierte en venta sin volver a descontar.
create function public.reserve_transfer(ref uuid, buyer jsonb, lines jsonb, expected numeric)
returns public.transfer_orders language plpgsql security definer set search_path='' as $$
declare
 o public.transfer_orders;
 p public.products;
 v public.product_variants;
 l jsonb;
 qty int;
 price numeric;
 amount numeric := 0;
 snapshot jsonb := '[]';
 variant boolean;
begin
 perform pg_advisory_xact_lock(hashtext(buyer->>'phone'));
 select * into o from public.transfer_orders where id=ref;
 if found then
   if (o.contact-'source')<>(buyer-'source') or o.total<>expected or o.payment<>'pending' or o.expires_at<=now()
      or (select jsonb_agg(value-'title'-'unit_price' order by value->>'id') from jsonb_array_elements(o.items))
       <> (select jsonb_agg(value order by value->>'id') from jsonb_array_elements(lines))
   then raise exception 'Pedido diferente'; end if;
   return o;
 end if;
 if buyer ? 'source' then
   perform pg_advisory_xact_lock(42,hashtext(buyer->>'source'));
   if (select count(*) from public.transfer_orders where contact->>'source'=buyer->>'source'
       and created_at>now()-interval '1 hour')>=5 then raise exception 'Límite temporal'; end if;
 end if;
 if exists(select from public.transfer_orders where contact->>'phone'=buyer->>'phone' and payment='pending' and expires_at>now())
 then raise exception 'Reserva pendiente'; end if;
 for l in select value from jsonb_array_elements(lines) order by value->>'id' loop
   qty := (l->>'quantity')::int;
   if qty not between 1 and 10000 then raise exception 'Cantidad inválida'; end if;
   select * into strict p from public.products where id=left(l->>'id',36)::uuid and published for update;
   variant := length(l->>'id')>36;
   if variant then
     select * into strict v from public.product_variants where product_id=p.id and id=substring(l->>'id' from 38)::uuid and sku=l->>'sku' and stock>=qty for update;
     price := v.transfer_price;
     if p.featured and p.offer_price>0 then price := round(round(v.price*p.offer_price/nullif(p.price,0))*0.9); end if;
     update public.product_variants set stock=stock-qty where id=v.id;
   else
     if p.sku<>l->>'sku' or p.stock<qty or exists(select from public.product_variants where product_id=p.id)
     then raise exception 'Stock insuficiente'; end if;
     price := case when p.featured and p.offer_price>0 then round(p.offer_price*0.9) else p.transfer_price end;
     update public.products set stock=stock-qty where id=p.id;
   end if;
   if price is null or price<=0 then raise exception 'Precio inválido'; end if;
   amount := amount+price*qty;
   snapshot := snapshot || jsonb_build_object('id',l->>'id','sku',l->>'sku','quantity',qty,'title',p.name,'unit_price',price);
 end loop;
 if amount<>expected then raise exception 'Precio actualizado'; end if;
 insert into public.transfer_orders(id,contact,items,total,expires_at)
 values(ref,buyer,snapshot,amount,public.transfer_deadline(now())) returning * into o;
 insert into public.transfer_holds(order_id,product_id,variant_id,sku)
 select ref,left(value->>'id',36)::uuid,nullif(substring(value->>'id' from 38),'')::uuid,value->>'sku'
 from jsonb_array_elements(snapshot);
 return o;
end $$;
revoke all on function public.reserve_transfer(uuid,jsonb,jsonb,numeric) from public,anon,authenticated;
grant execute on function public.reserve_transfer(uuid,jsonb,jsonb,numeric) to service_role;

create function public.manage_transfer(ref uuid, action text, code text default null)
returns void language plpgsql security definer set search_path='' as $$
declare o public.transfer_orders; l jsonb;
begin
 if action is distinct from 'expired' and not public.is_catalog_admin() then raise exception 'Acceso denegado'; end if;
 select * into strict o from public.transfer_orders where id=ref for update;
 if action='expired' and (o.payment<>'pending' or o.expires_at>now()) then return; end if;
 if o.payment='pending' and action in ('expired','cancelled') then
   for l in select value from jsonb_array_elements(o.items) loop
     if length(l->>'id')=36 then
       update public.products set stock=stock+(l->>'quantity')::int where id=(l->>'id')::uuid;
     else
       update public.product_variants set stock=stock+(l->>'quantity')::int where id=substring(l->>'id' from 38)::uuid;
     end if;
     if not found then raise exception 'Revisar SKU de la reserva'; end if;
   end loop;
   update public.transfer_orders set payment=action where id=ref;
 elsif o.payment='pending' and o.expires_at>now() and action in ('paid','extend') then
   if action='paid' then
     update public.transfer_orders set payment='paid',paid_at=now() where id=ref;
   else
     update public.transfer_orders set expires_at=public.transfer_deadline(expires_at) where id=ref;
   end if;
 elsif o.payment='paid' and (
   (o.delivery='pending' and action='preparing') or
   (o.delivery='preparing' and action=case when o.contact->>'mode'='shipping' then 'shipped' else 'ready' end) or
   (o.delivery in ('shipped','ready') and action='delivered')) then
   update public.transfer_orders set delivery=action,tracking=coalesce(left(code,120),tracking) where id=ref;
 else raise exception 'Estado inválido'; end if;
 if action in ('expired','cancelled','paid') then delete from public.transfer_holds where order_id=ref; end if;
end $$;
revoke all on function public.manage_transfer(uuid,text,text) from public,anon;
grant execute on function public.manage_transfer(uuid,text,text) to authenticated;
create index transfer_pending on public.transfer_orders(expires_at) where payment='pending';
create function public.expire_transfers() returns void language plpgsql security definer set search_path='' as $$
declare ref uuid;
begin
 for ref in select id from public.transfer_orders where payment='pending' and expires_at<=now() for update skip locked loop
   begin
     perform public.manage_transfer(ref,'expired');
   exception when others then raise warning 'Revisar reserva %: %',ref,sqlerrm;
   end;
 end loop;
end $$;
revoke all on function public.expire_transfers() from public,anon,authenticated;
-- Requiere pg_cron en Supabase.
create extension if not exists pg_cron;
select cron.schedule('expire-transfers','* * * * *','select public.expire_transfers()');
commit;
