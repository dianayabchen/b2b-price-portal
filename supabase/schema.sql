-- ============================================================
-- B2B Price Portal — Supabase SQL Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. PRICE GROUPS
CREATE TABLE IF NOT EXISTS price_groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default groups
INSERT INTO price_groups (name, discount_percent, description) VALUES
  ('Розница',  0,  'Стандартные розничные цены'),
  ('Партнёр',  10, 'Партнёрская скидка 10%'),
  ('Опт',      20, 'Оптовая скидка 20%'),
  ('VIP',      35, 'VIP скидка 35%')
ON CONFLICT DO NOTHING;

-- 2. USER PROFILES (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  company_name TEXT,
  contact_name TEXT,
  phone TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  price_group_id UUID REFERENCES price_groups(id) ON DELETE SET NULL,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  base_price NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
  unit TEXT DEFAULT 'шт.',
  in_stock BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Sample products
INSERT INTO products (sku, name, description, category, base_price, unit) VALUES
  ('PRD-001', 'Промышленный насос A100',  'Центробежный насос для перекачки жидкостей', 'Насосы',         100.00, 'шт.'),
  ('PRD-002', 'Промышленный насос B200',  'Вихревой насос высокого давления',            'Насосы',         180.00, 'шт.'),
  ('PRD-003', 'Фильтр грубой очистки',   'Сетчатый фильтр DN50',                        'Фильтры',         45.00, 'шт.'),
  ('PRD-004', 'Фильтр тонкой очистки',   'Картриджный фильтр 5 мкм',                    'Фильтры',         75.00, 'шт.'),
  ('PRD-005', 'Клапан шаровый DN25',     'Полнопроходный шаровый кран',                 'Арматура',        30.00, 'шт.'),
  ('PRD-006', 'Клапан шаровый DN50',     'Полнопроходный шаровый кран',                 'Арматура',        55.00, 'шт.'),
  ('PRD-007', 'Манометр 0-16 bar',       'Технический манометр',                        'КИПиА',           25.00, 'шт.'),
  ('PRD-008', 'Расходомер электромагн.', 'Расходомер DN100 с выходом 4-20 мА',          'КИПиА',          420.00, 'шт.'),
  ('PRD-009', 'Трубопровод стальной 1м', 'Бесшовная труба DN50',                        'Трубы',           15.00, 'м'),
  ('PRD-010', 'Теплообменник пластинч.', 'Пластинчатый теплообменник 50 кВт',           'Теплообменники', 890.00, 'шт.')
ON CONFLICT DO NOTHING;

-- 5. ROW LEVEL SECURITY
ALTER TABLE price_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE products     ENABLE ROW LEVEL SECURITY;

-- Helper: is current user an admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- price_groups policies
CREATE POLICY "Anyone authenticated can read price_groups"
  ON price_groups FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Only admins can modify price_groups"
  ON price_groups FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated USING (id = auth.uid() OR is_admin());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- products policies
CREATE POLICY "Approved users can read products"
  ON products FOR SELECT TO authenticated
  USING (
    is_admin() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND approved = TRUE)
  );

CREATE POLICY "Only admins can modify products"
  ON products FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 6. AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, contact_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'contact_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 7. UPDATE timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ADMIN SETUP: After running this SQL, set your admin user:
-- UPDATE profiles SET is_admin = TRUE WHERE email = 'your@email.com';
-- ============================================================
