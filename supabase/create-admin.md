# Habilitar el panel administrador

En una instalación nueva, ejecuta primero `migration.sql` y `admin-security.sql`. En la instalación existente de MOTORX solo se aplica `admin-security.sql`.

Selecciona en **Authentication → Users** la cuenta confirmada que administrará MOTORX GARAGE. Desde el editor SQL de Supabase, asigna el permiso al UUID de esa cuenta:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"motorx_admin": true}'::jsonb
where id = 'UUID-DE-LA-CUENTA'::uuid
  and email_confirmed_at is not null;
```

Verifica que el cambio se haya aplicado a una sola cuenta. Si el usuario tenía una sesión activa, debe cerrarla e iniciar sesión de nuevo en `/admin` para obtener el permiso actualizado.

El catálogo y las fotos son de lectura pública. Las escrituras del catálogo y la gestión de pedidos requieren el permiso `motorx_admin` en los metadatos de aplicación de Supabase Auth. El bucket `motorx-images` admite JPG, PNG o WebP de hasta 5 MB.
