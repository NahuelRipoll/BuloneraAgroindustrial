alter table public.transfer_orders add column mp_seller text, add column mp_payment text unique, add column mp_issue text;
create table public.mp_live_events(
 payment_id text primary key, order_id uuid not null references public.transfer_orders, state text not null, recorded_at timestamptz default now()
);
alter table public.mp_live_events enable row level security;
revoke all on public.mp_live_events from anon,authenticated;

create function public.reserve_live_mp(ref uuid, buyer jsonb, lines jsonb, expected numeric, seller text, status_key uuid)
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
     price := v.price;
     if p.featured and p.offer_price>0 then price := round(v.price*p.offer_price/nullif(p.price,0)); end if;
     update public.product_variants set stock=stock-qty where id=v.id;
   else
     if p.sku<>l->>'sku' or p.stock<qty or exists(select from public.product_variants where product_id=p.id)
     then raise exception 'Stock insuficiente'; end if;
     price := case when p.featured and p.offer_price>0 then p.offer_price else p.price end;
     update public.products set stock=stock-qty where id=p.id;
   end if;
   if price is null or price<=0 then raise exception 'Precio inválido'; end if;
   amount := amount+price*qty;
   snapshot := snapshot || jsonb_build_object('id',l->>'id','sku',l->>'sku','quantity',qty,'title',p.name,'unit_price',price);
 end loop;
 if amount<>expected then raise exception 'Precio actualizado'; end if;
 insert into public.transfer_orders(id,contact,items,total,expires_at,mp_seller,status_token)
 values(ref,buyer,snapshot,amount,now()+interval '30 minutes',seller,status_key) returning * into o;
 insert into public.transfer_holds(order_id,product_id,variant_id,sku)
 select ref,left(value->>'id',36)::uuid,nullif(substring(value->>'id' from 38),'')::uuid,value->>'sku'
 from jsonb_array_elements(snapshot);
 return o;
end $$;
revoke all on function public.reserve_live_mp(uuid,jsonb,jsonb,numeric,text,uuid) from public,anon,authenticated;
grant execute on function public.reserve_live_mp(uuid,jsonb,jsonb,numeric,text,uuid) to service_role;


alter function public.manage_transfer(uuid,text,text) rename to manage_order_internal;
revoke all on function public.manage_order_internal(uuid,text,text) from public, anon, authenticated, service_role;
create function public.manage_transfer(ref uuid, action text, code text default null)
returns void language plpgsql security definer set search_path='' as $$
declare o public.transfer_orders;
begin
 select * into strict o from public.transfer_orders where id=ref for update;
 if o.mp_seller is not null and action<>'expired' and (o.payment<>'paid' or o.mp_issue is not null) then
   raise exception 'Pago gestionado por Mercado Pago';
 end if;
 perform public.manage_order_internal(ref,action,code);
end $$;
revoke all on function public.manage_transfer(uuid,text,text) from public,anon;
grant execute on function public.manage_transfer(uuid,text,text) to authenticated;

create function public.record_live_mp_payment(p_order_id uuid,p_payment_id text,p_amount numeric,p_currency text,p_collector_id text,p_status text)
returns void language plpgsql security definer set search_path='' as $$
declare o public.transfer_orders; prior public.mp_live_events;
begin
 select * into strict o from public.transfer_orders where id=p_order_id for update;
 if o.mp_seller is null or o.mp_seller is distinct from p_collector_id or p_amount is distinct from o.total
   or p_currency is distinct from 'ARS' or p_payment_id is null or p_payment_id !~ '^[0-9]{1,30}$'
   or p_status is null or p_status not in ('approved','refunded','charged_back','in_mediation')
 then raise exception 'Pago inválido'; end if;
 select * into prior from public.mp_live_events where payment_id=p_payment_id for update;
 if found then
   if prior.order_id<>p_order_id then raise exception 'Pago en otro pedido'; end if;
   if prior.state=p_status or p_status='approved' then return; end if;
   update public.mp_live_events set state=p_status,recorded_at=now() where payment_id=p_payment_id;
 else
   insert into public.mp_live_events(payment_id,order_id,state) values(p_payment_id,p_order_id,p_status);
 end if;
 if p_status<>'approved' or o.payment<>'pending' or o.mp_issue is not null then
   update public.transfer_orders set mp_issue=case when p_status='approved' then 'Pago tardío o duplicado' else p_status end || ' · ' || p_payment_id where id=p_order_id;
   return;
 end if;
 update public.transfer_orders set payment='paid',mp_payment=p_payment_id,paid_at=now() where id=p_order_id;
 delete from public.transfer_holds where order_id=p_order_id;
end $$;
revoke all on function public.record_live_mp_payment(uuid,text,numeric,text,text,text) from public,anon,authenticated;
grant execute on function public.record_live_mp_payment(uuid,text,numeric,text,text,text) to service_role;

create function public.abort_live_mp(ref uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.transfer_orders set expires_at=now() where id=ref and mp_seller is not null and payment='pending';
 if found then perform public.manage_transfer(ref,'expired'); end if;
end $$;
revoke all on function public.abort_live_mp(uuid) from public,anon,authenticated;
grant execute on function public.abort_live_mp(uuid) to service_role;
