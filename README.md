# MOTORX GARAGE

Página web profesional para taller mecánico y tienda de repuestos automotrices.

## Tecnologías

- React + TypeScript + Vite
- Tailwind CSS
- Supabase (base de datos, autenticación, storage)
- Framer Motion (animaciones)
- Lucide React (iconos)

## Configuración

### 1. Variables de entorno

Copia `.env.example` a `.env` y configura tus credenciales de Supabase:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

### 2. Base de datos

1. Ve al **SQL Editor** en tu Dashboard de Supabase
2. Ejecuta el contenido de `supabase/migration.sql`
3. Ve a **Settings > API > Exposed schemas** y agrega `motorx_garage`
4. Aplica `supabase/admin-security.sql` para activar los permisos del panel y preparar el almacenamiento de imágenes.
5. Aplica `supabase/checkout-orders.sql` para validar los pedidos del carrito con el catálogo vigente.
6. Asigna el permiso a la cuenta confirmada según [la guía de administración](supabase/create-admin.md).

### 3. Vercel

Importa el repositorio como Vite. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con la URL y la clave pública del proyecto. `vercel.json` permite abrir directamente las rutas internas.

### 4. Desarrollo

```bash
npm install
npm run dev
```

### 5. Build

```bash
npm run build
```

## Estructura

```
src/
├── components/     # Componentes reutilizables
├── hooks/          # Custom hooks (cart, config, scroll)
├── lib/            # Supabase client, utilidades
├── pages/          # Páginas públicas
│   └── admin/      # Panel administrador
└── types/          # TypeScript interfaces
supabase/
├── migration.sql   # Esquema de base de datos
└── create-admin.md # Instrucciones para crear admin
```

## Panel Administrador

Accede en `/admin` con las credenciales configuradas.

Funciones:
- Gestión de productos (CRUD completo)
- Gestión de categorías
- Gestión de ofertas
- Consulta de pedidos
- Configuración del sitio (WhatsApp, teléfono, dirección, horarios)
