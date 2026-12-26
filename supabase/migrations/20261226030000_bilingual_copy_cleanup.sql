-- Keep catalog copy fully Arabic in *_ar and fully English in *_en.

UPDATE public.homepage_banners SET
  title_ar = 'شاشة إيربودز',
  subtitle_ar = 'شاشة إيربودز',
  title_en = 'AirPods display',
  subtitle_en = 'AirPods display'
WHERE id = 'e13cdb4b-96a4-48e7-9ad3-ce21d0ee5304';

UPDATE public.homepage_banners SET
  title_ar = 'خبراء في عالم المحمول بأكثر من 20 سنة خبرة',
  title_en = 'Mobile experts with more than 20 years of experience'
WHERE id = '69198fa8-cbce-45e6-bafb-9a8f428a3e9f';

UPDATE public.homepage_banners SET
  subtitle_ar = 'تسوق الآن',
  subtitle_en = 'Shop now'
WHERE id = '0c859649-b7aa-4880-b0ab-d248b994692d';

UPDATE public.categories SET
  name_ar = 'إكسسوارات سيارة',
  description_ar = 'إكسسوارات السيارات',
  name_en = 'Car accessories',
  description_en = 'Car accessories'
WHERE slug = 'car-accessories';

UPDATE public.product_images SET
  alt_text = 'تابلت وين تاتش K717',
  alt_text_en = 'Win Touch K717 tablet'
WHERE id = 'ef534641-086a-447e-9381-ec90597ef083';

UPDATE public.homepage_banners SET
  subtitle_ar = 'القاهرة الجديدة، التجمع الأول، المجاورة الرابعة، محل الدويلي ستورز',
  subtitle_en = 'New Cairo, First Settlement, Fourth Neighborhood, Doly Stores'
WHERE id = '278a904d-bc5f-44bb-ba8e-d74048ecd4b9';
