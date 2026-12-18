begin;
create function public.review_catalog_stock(p_changes jsonb, p_apply boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c jsonb;
  p public.products;
  v public.product_variants;
  current_qty integer;
  qty integer;
  reason text;
  result jsonb := '{}'::jsonb;
begin
  if public.is_catalog_admin() is not true then raise exception 'Acceso denegado'; end if;
  if jsonb_array_length(p_changes)>250 then raise exception 'Lote demasiado grande'; end if;
  perform pg_advisory_xact_lock(hashtext('catalog_write'));
  for c in select value from jsonb_array_elements(p_changes) order by value->>'product',value->>'sku' loop
    reason := null;
    qty := (c->>'stock')::integer;
    select * into p from public.products where id=(c->>'product')::uuid for update;
    if not found or qty is null or qty<0 then
      reason := 'Datos inválidos';
    elsif exists(select from public.product_variants where product_id=p.id) then
      select * into v from public.product_variants where product_id=p.id and sku=c->>'sku' for update;
      if not found or c->>'variant' is distinct from v.id::text then reason := 'Medida modificada'; end if;
      current_qty := v.stock;
    else
      if p.sku is distinct from c->>'sku' or c->>'variant' is not null then reason := 'Código modificado'; end if;
      current_qty := p.stock;
    end if;
    if reason is null then
      if exists(select from public.transfer_holds h where h.product_id=p.id and h.sku=c->>'sku') then
        reason := 'Reserva activa';
      elsif current_qty is distinct from (c->>'previous')::integer then
        reason := 'Stock modificado. Recargá el catálogo';
      elsif p_apply then
        if c->>'variant' is null then
          update public.products set stock=qty where id=p.id;
        else
          update public.product_variants set stock=qty where id=v.id;
          update public.products set stock=(select sum(stock) from public.product_variants where product_id=p.id) where id=p.id;
        end if;
      end if;
    end if;
    if reason is not null then result := result || jsonb_build_object(c->>'sku',reason); end if;
  end loop;
  return result;
end $$;
revoke all on function public.review_catalog_stock(jsonb,boolean) from public,anon;
grant execute on function public.review_catalog_stock(jsonb,boolean) to authenticated;
commit;
