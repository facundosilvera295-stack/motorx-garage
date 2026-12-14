begin;

revoke insert on motorx_garage.orders from anon, authenticated;
grant insert (id, customer_name, customer_phone, customer_email, items, notes)
  on motorx_garage.orders to anon, authenticated;

create or replace function motorx_garage.validate_checkout_order()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  submitted_lines integer;
  accepted_lines integer;
  order_items jsonb;
  order_total numeric;
begin
  new.customer_name := nullif(btrim(new.customer_name), '');
  new.customer_phone := nullif(btrim(new.customer_phone), '');
  new.customer_email := nullif(btrim(new.customer_email), '');
  new.notes := nullif(btrim(new.notes), '');

  if new.customer_name is null or char_length(new.customer_name) > 100
    or new.customer_phone is null or char_length(new.customer_phone) > 25
    or char_length(regexp_replace(new.customer_phone, '[^0-9]', '', 'g')) < 6
    or char_length(new.customer_email) > 254
    or char_length(new.notes) > 1000 then
    raise check_violation using message = 'Invalid checkout contact details';
  end if;

  if jsonb_typeof(new.items) is distinct from 'array' then
    raise exception 'Invalid order items';
  end if;

  submitted_lines := jsonb_array_length(new.items);
  if submitted_lines < 1 or submitted_lines > 100 then
    raise exception 'Invalid number of order lines';
  end if;

  with requested as materialized (
    select line.ordinality,
      case when line.value #>> '{product,id}' ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
        then (line.value #>> '{product,id}')::uuid end as product_id,
      case when line.value ->> 'quantity' ~ '^[1-9][0-9]{0,3}$'
        then (line.value ->> 'quantity')::integer end as quantity
    from jsonb_array_elements(new.items) with ordinality as line(value, ordinality)
  )
  select count(distinct p.id),
    jsonb_agg(jsonb_build_object(
      'product', jsonb_build_object('id', p.id, 'name', p.name, 'price', p.price),
      'quantity', r.quantity
    ) order by r.ordinality),
    sum(p.price * r.quantity)
  into accepted_lines, order_items, order_total
  from requested r
  join motorx_garage.products p on p.id = r.product_id
  where p.is_available is true and r.quantity <= p.stock and p.price >= 0;

  if accepted_lines <> submitted_lines or order_total >= 10000000000 then
    raise exception 'One or more items are unavailable or the order amount is invalid';
  end if;

  new.items := order_items;
  new.total := order_total;
  return new;
end;
$$;

drop trigger if exists trg_validate_checkout_order on motorx_garage.orders;
create trigger trg_validate_checkout_order
before insert on motorx_garage.orders
for each row when (current_user in ('anon', 'authenticated'))
execute function motorx_garage.validate_checkout_order();

commit;
