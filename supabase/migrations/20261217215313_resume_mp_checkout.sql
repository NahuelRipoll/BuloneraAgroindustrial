alter table public.transfer_orders add column mp_preference text, add column mp_url text;

-- Conservar las validaciones de precios y el bloqueo transaccional de ambas reservas.
-- Cambiar solo la comprobación por teléfono. Si cambió la función base, abortar.
do $migration$
declare
 signature regprocedure;
 original text;
 guard text := 'if exists(select from public.transfer_orders where contact->>''phone''=buyer->>''phone'' and payment=''pending'' and expires_at>now())';
begin
 foreach signature in array array['public.reserve_live_mp(uuid,jsonb,jsonb,numeric,text,uuid)'::regprocedure,
   'public.reserve_transfer(uuid,jsonb,jsonb,numeric)'::regprocedure] loop
   original := pg_get_functiondef(signature);
   if position(guard in original)=0 then raise exception 'Verificar función %',signature; end if;
   execute replace(original,guard,$condition$if exists(
     select from public.transfer_orders t where t.contact->>'phone'=buyer->>'phone'
       and t.payment='pending' and t.expires_at>now()
       and (t.mp_seller is null or
         (select jsonb_agg(jsonb_build_array(i->>'id',i->>'quantity') order by i->>'id') from jsonb_array_elements(t.items) i)
          = (select jsonb_agg(jsonb_build_array(i->>'id',i->>'quantity') order by i->>'id') from jsonb_array_elements(lines) i))
   )$condition$);
 end loop;
end $migration$;

create function public.cancel_live_mp(ref uuid, status_key uuid) returns void
language plpgsql security definer set search_path='' as $$
declare o public.transfer_orders;
begin
 select * into strict o from public.transfer_orders where id=ref and status_token=status_key
   and mp_seller is not null and mp_preference is not null for update;
 if o.payment='cancelled' then return; end if;
 if o.payment<>'pending' or o.mp_issue is not null then raise exception 'Revisar estado'; end if;
 -- Liberar con el mismo mecanismo que el vencimiento y registrar la cancelación del comprador.
 update public.transfer_orders set expires_at=now() where id=ref;
 perform public.manage_transfer(ref,'expired');
 update public.transfer_orders set payment='cancelled' where id=ref and payment='expired';
end $$;
revoke all on function public.cancel_live_mp(uuid,uuid) from public,anon,authenticated;
grant execute on function public.cancel_live_mp(uuid,uuid) to service_role;
