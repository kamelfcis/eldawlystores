-- Bilingual catalog: Arabic stays in *_ar, English lives in *_en.
-- Storefront falls back to the other language when one side is empty.

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT;

ALTER TABLE public.homepage_banners
  ADD COLUMN IF NOT EXISTS title_en TEXT,
  ADD COLUMN IF NOT EXISTS subtitle_en TEXT;

ALTER TABLE public.brands
  ADD COLUMN IF NOT EXISTS name_ar TEXT;

CREATE OR REPLACE FUNCTION public.products_search_vector_update()
RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    to_tsvector('arabic', coalesce(NEW.name_ar, '') || ' ' || coalesce(NEW.description_ar, ''))
    || to_tsvector('english', coalesce(NEW.name_en, '') || ' ' || coalesce(NEW.description_en, ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

UPDATE public.categories SET
  name_en = CASE slug
    WHEN 'car-accessories' THEN 'Car accessories'
    WHEN 'mobiles' THEN 'Mobiles'
    WHEN 'tablets' THEN 'Tablets'
    WHEN 'laptops' THEN 'Laptops'
    WHEN 'headphones' THEN 'Headphones'
    WHEN 'accessories' THEN 'Accessories'
    ELSE name_en
  END,
  description_en = CASE slug
    WHEN 'mobiles' THEN 'Smartphones'
    WHEN 'tablets' THEN 'Tablet devices'
    WHEN 'laptops' THEN 'Laptop computers'
    WHEN 'headphones' THEN 'Wireless and wired headphones'
    WHEN 'accessories' THEN 'Chargers, cables, and accessories'
    ELSE description_en
  END
WHERE slug IN ('car-accessories', 'mobiles', 'tablets', 'laptops', 'headphones', 'accessories');

UPDATE public.products SET
  name_ar = CASE slug
    WHEN 'tablet-kids' THEN 'تابلت وين تاتش K717'
    ELSE name_ar
  END,
  description_ar = CASE slug
    WHEN 'tablet-kids' THEN 'تابلت للأطفال'
    ELSE description_ar
  END,
  name_en = CASE slug
    WHEN 'tablet-kids' THEN 'Win Touch K717 tablet'
    WHEN 'ipad-air' THEN 'iPad Air'
    WHEN 'iphone-15' THEN 'iPhone 15'
    WHEN 'airpods-pro' THEN 'AirPods Pro'
    WHEN 'galaxy-s24' THEN 'Galaxy S24'
    WHEN 'samsung-charger-25w' THEN 'Samsung 25W charger'
    WHEN 'xiaomi-14' THEN 'Xiaomi 14'
    WHEN 'macbook-air' THEN 'MacBook Air'
    ELSE name_en
  END,
  description_en = CASE slug
    WHEN 'tablet-kids' THEN 'Kids tablet'
    WHEN 'ipad-air' THEN 'Lightweight iPad Air for work and study'
    WHEN 'iphone-15' THEN 'iPhone 15 with a Super Retina display'
    WHEN 'airpods-pro' THEN 'AirPods Pro with noise cancellation'
    WHEN 'galaxy-s24' THEN 'Samsung Galaxy S24 smartphone'
    WHEN 'samsung-charger-25w' THEN 'Samsung 25W fast charger'
    WHEN 'xiaomi-14' THEN 'Xiaomi 14 with fast charging'
    WHEN 'macbook-air' THEN 'MacBook Air laptop with an Apple chip'
    ELSE description_en
  END
WHERE slug IN (
  'tablet-kids', 'ipad-air', 'iphone-15', 'airpods-pro',
  'galaxy-s24', 'samsung-charger-25w', 'xiaomi-14', 'macbook-air'
);

UPDATE public.homepage_banners SET
  title_en = CASE id
    WHEN 'b1000000-0000-4000-8000-000000000001' THEN 'Mobile offers'
    WHEN '9e08c64b-0a0c-4f03-a2f0-3be8e9821118' THEN 'Nokia offer'
    WHEN '278a904d-bc5f-44bb-ba8e-d74048ecd4b9' THEN 'Free shipping on orders over EGP 50,000 — cash on delivery'
    WHEN '69198fa8-cbce-45e6-bafb-9a8f428a3e9f' THEN 'Mobile experts with more than 20 years of experience'
    WHEN '0c859649-b7aa-4880-b0ab-d248b994692d' THEN 'Today''s offer'
    WHEN 'e13cdb4b-96a4-48e7-9ad3-ce21d0ee5304' THEN 'AirPods display'
    WHEN '0cf14cf1-8dc1-49af-905c-51aab87d5313' THEN 'Installments and same-day pickup from stores'
    ELSE title_en
  END,
  subtitle_en = CASE id
    WHEN 'b1000000-0000-4000-8000-000000000001' THEN 'Shop iPhone 15 at the best price'
    WHEN '9e08c64b-0a0c-4f03-a2f0-3be8e9821118' THEN 'Nokia offer'
    WHEN '278a904d-bc5f-44bb-ba8e-d74048ecd4b9' THEN 'New Cairo, First Settlement, Fourth Neighborhood, Eldawly Stores'
    WHEN '0c859649-b7aa-4880-b0ab-d248b994692d' THEN 'Shop now'
    WHEN 'e13cdb4b-96a4-48e7-9ad3-ce21d0ee5304' THEN 'AirPods display'
    ELSE subtitle_en
  END
WHERE id IN (
  'b1000000-0000-4000-8000-000000000001',
  '9e08c64b-0a0c-4f03-a2f0-3be8e9821118',
  '278a904d-bc5f-44bb-ba8e-d74048ecd4b9',
  '69198fa8-cbce-45e6-bafb-9a8f428a3e9f',
  '0c859649-b7aa-4880-b0ab-d248b994692d',
  'e13cdb4b-96a4-48e7-9ad3-ce21d0ee5304',
  '0cf14cf1-8dc1-49af-905c-51aab87d5313'
);

UPDATE public.brands SET name_ar = CASE slug
  WHEN 'apple' THEN 'أبل'
  WHEN 'samsung' THEN 'سامسونج'
  WHEN 'xiaomi' THEN 'شاومي'
  ELSE COALESCE(name_ar, name)
END
WHERE slug IN ('apple', 'samsung', 'xiaomi');

UPDATE public.products
SET search_vector =
  to_tsvector('arabic', coalesce(name_ar, '') || ' ' || coalesce(description_ar, ''))
  || to_tsvector('english', coalesce(name_en, '') || ' ' || coalesce(description_en, ''));
