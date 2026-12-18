begin;
alter table public.transfer_orders
  add column order_number bigint,
  add column mp_method text,
  add column mp_installments integer;

with numbered as (
  select id, 10000 + row_number() over (order by created_at, id) as num
  from public.transfer_orders
)
update public.transfer_orders o set order_number = n.num from numbered n where o.id = n.id;

alter table public.transfer_orders alter column order_number set not null,
  add unique (order_number);
alter table public.transfer_orders alter column order_number add generated always as identity;
select setval(pg_get_serial_sequence('public.transfer_orders','order_number'),
  coalesce(max(order_number),10000)+1, false) from public.transfer_orders;

-- Keep the original RPC available for older clients and non-approval events.
create function public.record_live_mp_details(p_order_id uuid,p_payment_id text,p_amount numeric,
  p_currency text,p_collector_id text,p_status text,p_method text,p_installments integer)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.record_live_mp_payment(p_order_id,p_payment_id,p_amount,p_currency,p_collector_id,p_status);
  update public.transfer_orders
    set mp_method=coalesce(mp_method,p_method), mp_installments=coalesce(mp_installments,p_installments)
    where id=p_order_id and mp_payment=p_payment_id and payment='paid'
      and mp_issue is null and p_status='approved';
end $$;
revoke all on function public.record_live_mp_details(uuid,text,numeric,text,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.record_live_mp_details(uuid,text,numeric,text,text,text,text,integer) to service_role;
commit;
