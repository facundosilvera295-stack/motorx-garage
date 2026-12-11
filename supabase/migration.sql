-- ============================================================
-- MOTORX GARAGE - Database Migration
-- Esquema exclusivo: motorx_garage
-- ============================================================

-- 1. Crear el esquema exclusivo
CREATE SCHEMA IF NOT EXISTS motorx_garage;

-- 2. Tabla de categorías
CREATE TABLE motorx_garage.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabla de productos
CREATE TABLE motorx_garage.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  original_price NUMERIC(12,2),
  image_url TEXT,
  category_id UUID REFERENCES motorx_garage.categories(id) ON DELETE SET NULL,
  stock INT DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  is_offer BOOLEAN DEFAULT false,
  offer_label TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Tabla de configuración del sitio
CREATE TABLE motorx_garage.site_config (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Tabla de pedidos / solicitudes
CREATE TABLE motorx_garage.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  total NUMERIC(12,2) DEFAULT 0,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Índices
CREATE INDEX idx_products_category ON motorx_garage.products(category_id);
CREATE INDEX idx_products_is_offer ON motorx_garage.products(is_offer) WHERE is_offer = true;
CREATE INDEX idx_products_is_available ON motorx_garage.products(is_available);
CREATE INDEX idx_orders_status ON motorx_garage.orders(status);

-- 7. Función para actualizar updated_at
CREATE OR REPLACE FUNCTION motorx_garage.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Triggers de updated_at
CREATE TRIGGER trg_categories_updated
  BEFORE UPDATE ON motorx_garage.categories
  FOR EACH ROW EXECUTE FUNCTION motorx_garage.update_updated_at();

CREATE TRIGGER trg_products_updated
  BEFORE UPDATE ON motorx_garage.products
  FOR EACH ROW EXECUTE FUNCTION motorx_garage.update_updated_at();

CREATE TRIGGER trg_site_config_updated
  BEFORE UPDATE ON motorx_garage.site_config
  FOR EACH ROW EXECUTE FUNCTION motorx_garage.update_updated_at();

CREATE TRIGGER trg_orders_updated
  BEFORE UPDATE ON motorx_garage.orders
  FOR EACH ROW EXECUTE FUNCTION motorx_garage.update_updated_at();

-- 9. Habilitar RLS
ALTER TABLE motorx_garage.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorx_garage.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorx_garage.site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorx_garage.orders ENABLE ROW LEVEL SECURITY;

-- 10. Políticas de lectura pública
CREATE POLICY "categories_public_read" ON motorx_garage.categories
  FOR SELECT USING (true);

CREATE POLICY "products_public_read" ON motorx_garage.products
  FOR SELECT USING (true);

CREATE POLICY "site_config_public_read" ON motorx_garage.site_config
  FOR SELECT USING (true);

-- 11. Políticas de escritura para administradores autenticados
CREATE POLICY "categories_admin_insert" ON motorx_garage.categories
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "categories_admin_update" ON motorx_garage.categories
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "categories_admin_delete" ON motorx_garage.categories
  FOR DELETE TO authenticated USING (true);

CREATE POLICY "products_admin_insert" ON motorx_garage.products
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "products_admin_update" ON motorx_garage.products
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "products_admin_delete" ON motorx_garage.products
  FOR DELETE TO authenticated USING (true);

CREATE POLICY "site_config_admin_insert" ON motorx_garage.site_config
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "site_config_admin_update" ON motorx_garage.site_config
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "site_config_admin_delete" ON motorx_garage.site_config
  FOR DELETE TO authenticated USING (true);

CREATE POLICY "orders_public_insert" ON motorx_garage.orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "orders_admin_read" ON motorx_garage.orders
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "orders_admin_update" ON motorx_garage.orders
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "orders_admin_delete" ON motorx_garage.orders
  FOR DELETE TO authenticated USING (true);

-- 12. Exponer el esquema a la API de Supabase
-- NOTA: Debes agregar 'motorx_garage' a la lista de esquemas expuestos
-- en la configuración de tu proyecto Supabase:
-- Dashboard > Settings > API > Exposed schemas > agregar "motorx_garage"

-- 13. Datos iniciales: categorías
INSERT INTO motorx_garage.categories (name, slug, description, image_url, sort_order) VALUES
  ('Amortiguadores', 'amortiguadores', 'Amortiguadores para todo tipo de vehículos', '/images/amortiguadores-tipos.png', 1),
  ('Filtros', 'filtros', 'Filtros de aceite, aire, combustible y más', '/images/filtros-tipos.png', 2),
  ('Frenos', 'frenos', 'Pastillas, discos y sistemas de freno', '/images/frenos-disco.png', 3),
  ('Baterías', 'baterias', 'Baterías de alta calidad para tu vehículo', '/images/bateria-varta.png', 4),
  ('Aceites', 'aceites', 'Aceites de motor y lubricantes', NULL, 5),
  ('Repuestos de Motor', 'repuestos-motor', 'Piezas y componentes de motor', NULL, 6),
  ('Accesorios Automotrices', 'accesorios', 'Accesorios para personalizar tu vehículo', NULL, 7),
  ('Otros Repuestos', 'otros', 'Repuestos adicionales y piezas varias', NULL, 8);

-- 14. Datos iniciales: configuración del sitio
INSERT INTO motorx_garage.site_config (key, value) VALUES
  ('whatsapp_number', '+595000000000'),
  ('phone', '+595000000000'),
  ('address', 'Dirección del taller - Ciudad, País'),
  ('schedule', 'Lunes a Viernes: 8:00 - 18:00 | Sábados: 8:00 - 13:00'),
  ('email', 'contacto@motorxgarage.com'),
  ('hero_title', 'MOTORX GARAGE'),
  ('hero_subtitle', 'Tu taller mecánico y tienda de repuestos de confianza'),
  ('hero_description', 'Repuestos automotrices de calidad, servicio técnico profesional y atención personalizada para tu vehículo.');

-- 15. Productos de ejemplo (datos de prueba, no productos reales del negocio)
INSERT INTO motorx_garage.products (name, slug, description, price, original_price, image_url, category_id, stock, is_available, is_offer, offer_label) VALUES
  ('Amortiguador Delantero Monroe', 'amortiguador-delantero-monroe', 'Amortiguador delantero de alta calidad para sedan y SUV. Garantía de 12 meses.', 185000, NULL, '/images/amortiguadores-tipos.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'amortiguadores'), 15, true, false, NULL),
  ('Filtro de Aceite Bosch', 'filtro-aceite-bosch', 'Filtro de aceite original Bosch. Compatible con múltiples modelos.', 45000, NULL, '/images/filtros-tipos.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'filtros'), 30, true, false, NULL),
  ('Pastillas de Freno Ferodo', 'pastillas-freno-ferodo', 'Pastillas de freno delanteras Ferodo Premium. Alto rendimiento.', 120000, 150000, '/images/frenos-disco.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'frenos'), 20, true, true, '20% OFF'),
  ('Batería Varta 50Ah 12V', 'bateria-varta-50ah', 'Batería Varta Silver 50Ah. Libre de mantenimiento. Delivery a todo el país.', 460400, 514701, '/images/bateria-varta.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'baterias'), 8, true, true, '15% OFF'),
  ('Aceite Shell Helix 10W-40 4L', 'aceite-shell-helix-10w40', 'Aceite de motor semi-sintético Shell Helix HX7. Envase de 4 litros.', 195000, NULL, NULL, (SELECT id FROM motorx_garage.categories WHERE slug = 'aceites'), 25, true, false, NULL),
  ('Kit de Distribución Gates', 'kit-distribucion-gates', 'Kit completo de distribución Gates. Incluye correa, tensor y rodillos.', 450000, 520000, NULL, (SELECT id FROM motorx_garage.categories WHERE slug = 'repuestos-motor'), 5, true, true, 'PROMO'),
  ('Funda para Volante Premium', 'funda-volante-premium', 'Funda de cuero sintético para volante. Universal. Color negro.', 65000, NULL, NULL, (SELECT id FROM motorx_garage.categories WHERE slug = 'accesorios'), 40, true, false, NULL),
  ('Filtro de Aire Mann', 'filtro-aire-mann', 'Filtro de aire Mann de alta eficiencia. Mejora el rendimiento del motor.', 55000, NULL, '/images/filtros-tipos.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'filtros'), 18, true, false, NULL),
  ('Disco de Freno Ventilado', 'disco-freno-ventilado', 'Disco de freno ventilado para vehículos livianos. Par delantero.', 280000, 320000, '/images/frenos-disco.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'frenos'), 10, true, true, '12% OFF'),
  ('Amortiguador Trasero KYB', 'amortiguador-trasero-kyb', 'Amortiguador trasero KYB Excel-G. Rendimiento original.', 165000, NULL, '/images/amortiguadores-modelos.png', (SELECT id FROM motorx_garage.categories WHERE slug = 'amortiguadores'), 12, true, false, NULL);
