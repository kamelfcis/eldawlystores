-- English image alt text sits beside the Arabic alt_text.
ALTER TABLE public.product_images
  ADD COLUMN IF NOT EXISTS alt_text_en TEXT;

UPDATE public.product_images AS images
SET alt_text_en = products.name_en
FROM public.products
WHERE images.product_id = products.id
  AND (images.alt_text_en IS NULL OR btrim(images.alt_text_en) = '')
  AND products.name_en IS NOT NULL
  AND btrim(products.name_en) <> '';
