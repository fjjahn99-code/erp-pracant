-- ============================================================
-- Supabase migrace: přihlašování + izolace dat uživatelů
-- Spusť v Supabase SQL Editoru (studio.supabase.com → SQL Editor)
-- ============================================================

-- 1. Přidání sloupce user_id do všech tabulek
ALTER TABLE zakazky  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE klienti  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE material ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE kalendar ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);
ALTER TABLE nastaveni ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- 2. Trigger funkce — automaticky nastaví user_id při insertu
CREATE OR REPLACE FUNCTION nastavit_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Triggery na každé tabulce
DROP TRIGGER IF EXISTS zakazky_user_id  ON zakazky;
DROP TRIGGER IF EXISTS klienti_user_id  ON klienti;
DROP TRIGGER IF EXISTS material_user_id ON material;
DROP TRIGGER IF EXISTS kalendar_user_id ON kalendar;
DROP TRIGGER IF EXISTS nastaveni_user_id ON nastaveni;

CREATE TRIGGER zakazky_user_id  BEFORE INSERT ON zakazky  FOR EACH ROW EXECUTE FUNCTION nastavit_user_id();
CREATE TRIGGER klienti_user_id  BEFORE INSERT ON klienti  FOR EACH ROW EXECUTE FUNCTION nastavit_user_id();
CREATE TRIGGER material_user_id BEFORE INSERT ON material FOR EACH ROW EXECUTE FUNCTION nastavit_user_id();
CREATE TRIGGER kalendar_user_id BEFORE INSERT ON kalendar FOR EACH ROW EXECUTE FUNCTION nastavit_user_id();
CREATE TRIGGER nastaveni_user_id BEFORE INSERT ON nastaveni FOR EACH ROW EXECUTE FUNCTION nastavit_user_id();

-- 4. Zapnutí Row Level Security (RLS)
ALTER TABLE zakazky  ENABLE ROW LEVEL SECURITY;
ALTER TABLE klienti  ENABLE ROW LEVEL SECURITY;
ALTER TABLE material ENABLE ROW LEVEL SECURITY;
ALTER TABLE kalendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE nastaveni ENABLE ROW LEVEL SECURITY;

-- 5. RLS politiky — každý vidí jen svá data
DROP POLICY IF EXISTS vlastni_zakazky  ON zakazky;
DROP POLICY IF EXISTS vlastni_klienti  ON klienti;
DROP POLICY IF EXISTS vlastni_material ON material;
DROP POLICY IF EXISTS vlastni_kalendar ON kalendar;
DROP POLICY IF EXISTS vlastni_nastaveni ON nastaveni;

CREATE POLICY vlastni_zakazky  ON zakazky  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY vlastni_klienti  ON klienti  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY vlastni_material ON material FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY vlastni_kalendar ON kalendar FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY vlastni_nastaveni ON nastaveni FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- Hotovo! Stávající záznamy (bez user_id) zůstanou viditelné
-- pouze pokud je ručně nastavíš: UPDATE zakazky SET user_id = '<tvoje-uuid>';
-- Své UUID najdeš v Supabase → Authentication → Users.
-- ============================================================
