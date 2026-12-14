begin;

alter function motorx_garage.update_updated_at() set search_path = '';

grant usage on schema motorx_garage to anon, authenticated;
revoke all on motorx_garage.categories, motorx_garage.products, motorx_garage.site_config, motorx_garage.orders
  from public, anon, authenticated;
grant select on motorx_garage.categories, motorx_garage.products, motorx_garage.site_config to anon, authenticated;
grant insert, update, delete on motorx_garage.categories, motorx_garage.products, motorx_garage.site_config to authenticated;
grant insert on motorx_garage.orders to anon, authenticated;
grant select, update, delete on motorx_garage.orders to authenticated;

alter policy categories_admin_insert on motorx_garage.categories with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy categories_admin_update on motorx_garage.categories using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb) with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy categories_admin_delete on motorx_garage.categories using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);

alter policy products_admin_insert on motorx_garage.products with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy products_admin_update on motorx_garage.products using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb) with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy products_admin_delete on motorx_garage.products using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);

alter policy site_config_admin_insert on motorx_garage.site_config with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy site_config_admin_update on motorx_garage.site_config using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb) with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy site_config_admin_delete on motorx_garage.site_config using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);

alter policy orders_admin_read on motorx_garage.orders using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy orders_admin_update on motorx_garage.orders using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb) with check ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy orders_admin_delete on motorx_garage.orders using ((select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb);
alter policy orders_public_insert on motorx_garage.orders with check (status = 'pending');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('motorx-images', 'motorx-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists motorx_admin_upload on storage.objects;
create policy motorx_admin_upload on storage.objects for insert to authenticated
with check (
  bucket_id = 'motorx-images'
  and (storage.foldername(name))[1] = 'products'
  and (select auth.jwt()) -> 'app_metadata' -> 'motorx_admin' = 'true'::jsonb
);

commit;
