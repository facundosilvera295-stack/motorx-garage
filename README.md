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
4. Crea el usuario administrador desde **Authentication > Users > Add user**

### 3. Storage (opcional, para subir imágenes)

1. Ve a **Storage** en Supabase
2. Crea un bucket llamado `motorx-images`
3. Hazlo público (para que las imágenes sean accesibles)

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
