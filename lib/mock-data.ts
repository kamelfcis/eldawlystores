import type { Brand, Category, ProductWithDetails } from "@/lib/types/database";

export const mockCategories: Category[] = [
  { id: "cat-1", name_ar: "هواتف ذكية", name_en: "Smartphones", slug: "smartphones", description_ar: "أحدث الهواتف الذكية", description_en: "Latest smartphones", image_url: null, sort_order: 1, created_at: "2026-01-01T00:00:00Z" },
  { id: "cat-2", name_ar: "لابتوب", name_en: "Laptops", slug: "laptops", description_ar: "أجهزة لابتوب للعمل والألعاب", description_en: "Laptops for work and gaming", image_url: null, sort_order: 2, created_at: "2026-01-01T00:00:00Z" },
  { id: "cat-3", name_ar: "سماعات", name_en: "Headphones", slug: "headphones", description_ar: "سماعات لاسلكية وسلكية", description_en: "Wireless and wired headphones", image_url: null, sort_order: 3, created_at: "2026-01-01T00:00:00Z" },
  { id: "cat-4", name_ar: "إكسسوارات", name_en: "Accessories", slug: "accessories", description_ar: "كفرات وشواحن وكابلات", description_en: "Cases, chargers, and cables", image_url: null, sort_order: 4, created_at: "2026-01-01T00:00:00Z" },
];

export const mockBrands: Brand[] = [
  { id: "brand-1", name: "Apple", name_ar: "أبل", slug: "apple", logo_url: null, created_at: "2026-01-01T00:00:00Z" },
  { id: "brand-2", name: "Samsung", name_ar: "سامسونج", slug: "samsung", logo_url: null, created_at: "2026-01-01T00:00:00Z" },
  { id: "brand-3", name: "Xiaomi", name_ar: "شاومي", slug: "xiaomi", logo_url: null, created_at: "2026-01-01T00:00:00Z" },
];

export const mockProducts: ProductWithDetails[] = [
  {
    id: "prod-1", name_ar: "آيفون 16 برو", name_en: "iPhone 16 Pro", slug: "iphone-16-pro", description_ar: "أحدث iPhone مع شريحة A18 Pro", description_en: "Latest iPhone with the A18 Pro chip",
    category_id: "cat-1", brand_id: "brand-1", status: "active", rating: 4.8,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [
      { label: "الذاكرة", value: "12 جيجا", label_en: "Memory", value_en: "12 GB" },
      { label: "المعالج", value: "A18 Pro", label_en: "Processor", value_en: "A18 Pro" },
      { label: "الشاشة", value: "6.3 بوصة", label_en: "Display", value_en: "6.3 inches" },
    ] },
    brand: mockBrands[0], category: mockCategories[0],
    variants: [
      { id: "var-1", product_id: "prod-1", sku: "IP16P-256-BK", price_piasters: 6499900, compare_at_piasters: 6999900, cost_price_piasters: null, stock: 12, is_default: true, created_at: "2026-01-01T00:00:00Z" },
      { id: "var-2", product_id: "prod-1", sku: "IP16P-512-BK", price_piasters: 7499900, compare_at_piasters: 7999900, cost_price_piasters: null, stock: 5, is_default: false, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-1", product_id: "prod-1", url: "/placeholder-product.svg", alt_text: "آيفون 16 برو", alt_text_en: "iPhone 16 Pro", sort_order: 0 }],
    specs: [
      { label: "الذاكرة", value: "12 جيجا", label_en: "Memory", value_en: "12 GB" },
      { label: "المعالج", value: "A18 Pro", label_en: "Processor", value_en: "A18 Pro" },
      { label: "الشاشة", value: "6.3 بوصة", label_en: "Display", value_en: "6.3 inches" },
    ],
    defaultVariant: { id: "var-1", product_id: "prod-1", sku: "IP16P-256-BK", price_piasters: 6499900, compare_at_piasters: 6999900, cost_price_piasters: null, stock: 12, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
  {
    id: "prod-2", name_ar: "سامسونج جالاكسي إس 25 ألترا", name_en: "Samsung Galaxy S25 Ultra", slug: "samsung-galaxy-s25-ultra", description_ar: "أقوى هاتف Samsung مع S Pen", description_en: "Samsung's most powerful phone with S Pen",
    category_id: "cat-1", brand_id: "brand-2", status: "active", rating: 4.7,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [
      { label: "الذاكرة", value: "12 جيجا", label_en: "Memory", value_en: "12 GB" },
      { label: "المعالج", value: "Snapdragon 8 Elite", label_en: "Processor", value_en: "Snapdragon 8 Elite" },
    ] },
    brand: mockBrands[1], category: mockCategories[0],
    variants: [
      { id: "var-3", product_id: "prod-2", sku: "SGS25U-256", price_piasters: 5499900, compare_at_piasters: 5999900, cost_price_piasters: null, stock: 8, is_default: true, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-2", product_id: "prod-2", url: "/placeholder-product.svg", alt_text: "جالاكسي إس 25 ألترا", alt_text_en: "Galaxy S25 Ultra", sort_order: 0 }],
    specs: [
      { label: "الذاكرة", value: "12 جيجا", label_en: "Memory", value_en: "12 GB" },
      { label: "المعالج", value: "Snapdragon 8 Elite", label_en: "Processor", value_en: "Snapdragon 8 Elite" },
    ],
    defaultVariant: { id: "var-3", product_id: "prod-2", sku: "SGS25U-256", price_piasters: 5499900, compare_at_piasters: 5999900, cost_price_piasters: null, stock: 8, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
  {
    id: "prod-3", name_ar: "ماك بوك إير M4", name_en: "MacBook Air M4", slug: "macbook-air-m4", description_ar: "لابتوب خفيف بمعالج M4", description_en: "Lightweight laptop with the M4 chip",
    category_id: "cat-2", brand_id: "brand-1", status: "active", rating: 4.9,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [] },
    brand: mockBrands[0], category: mockCategories[1],
    variants: [
      { id: "var-4", product_id: "prod-3", sku: "MBA-M4-256", price_piasters: 4999900, compare_at_piasters: null, cost_price_piasters: null, stock: 3, is_default: true, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-3", product_id: "prod-3", url: "/placeholder-product.svg", alt_text: "ماك بوك إير M4", alt_text_en: "MacBook Air M4", sort_order: 0 }],
    specs: [],
    defaultVariant: { id: "var-4", product_id: "prod-3", sku: "MBA-M4-256", price_piasters: 4999900, compare_at_piasters: null, cost_price_piasters: null, stock: 3, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
  {
    id: "prod-4", name_ar: "إيربودز برو 3", name_en: "AirPods Pro 3", slug: "airpods-pro-3", description_ar: "سماعات Apple مع إلغاء الضوضاء", description_en: "Apple headphones with noise cancellation",
    category_id: "cat-3", brand_id: "brand-1", status: "active", rating: 4.6,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [] },
    brand: mockBrands[0], category: mockCategories[2],
    variants: [
      { id: "var-5", product_id: "prod-4", sku: "APP3-WHT", price_piasters: 999900, compare_at_piasters: 1199900, cost_price_piasters: null, stock: 20, is_default: true, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-4", product_id: "prod-4", url: "/placeholder-product.svg", alt_text: "إيربودز برو 3", alt_text_en: "AirPods Pro 3", sort_order: 0 }],
    specs: [],
    defaultVariant: { id: "var-5", product_id: "prod-4", sku: "APP3-WHT", price_piasters: 999900, compare_at_piasters: 1199900, cost_price_piasters: null, stock: 20, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
  {
    id: "prod-5", name_ar: "شاومي ريدمي نوت 14", name_en: "Xiaomi Redmi Note 14", slug: "xiaomi-redmi-note-14", description_ar: "هاتف اقتصادي بمواصفات ممتازة", description_en: "Affordable phone with strong specs",
    category_id: "cat-1", brand_id: "brand-3", status: "active", rating: 4.3,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [] },
    brand: mockBrands[2], category: mockCategories[0],
    variants: [
      { id: "var-6", product_id: "prod-5", sku: "RN14-128", price_piasters: 899900, compare_at_piasters: 999900, cost_price_piasters: null, stock: 25, is_default: true, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-5", product_id: "prod-5", url: "/placeholder-product.svg", alt_text: "ريدمي نوت 14", alt_text_en: "Redmi Note 14", sort_order: 0 }],
    specs: [],
    defaultVariant: { id: "var-6", product_id: "prod-5", sku: "RN14-128", price_piasters: 899900, compare_at_piasters: 999900, cost_price_piasters: null, stock: 25, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
  {
    id: "prod-6", name_ar: "شاحن MagSafe 25W", name_en: "MagSafe 25W charger", slug: "magsafe-charger-25w", description_ar: "شاحن لاسلكي سريع متوافق مع iPhone", description_en: "Fast wireless charger compatible with iPhone",
    category_id: "cat-4", brand_id: "brand-1", status: "active", rating: 4.5,
    created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
    document: { specs: [] },
    brand: mockBrands[0], category: mockCategories[3],
    variants: [
      { id: "var-7", product_id: "prod-6", sku: "MS25W", price_piasters: 199900, compare_at_piasters: null, cost_price_piasters: null, stock: 50, is_default: true, created_at: "2026-01-01T00:00:00Z" },
    ],
    images: [{ id: "img-6", product_id: "prod-6", url: "/placeholder-product.svg", alt_text: "شاحن ماج سيف", alt_text_en: "MagSafe Charger", sort_order: 0 }],
    specs: [],
    defaultVariant: { id: "var-7", product_id: "prod-6", sku: "MS25W", price_piasters: 199900, compare_at_piasters: null, cost_price_piasters: null, stock: 50, is_default: true, created_at: "2026-01-01T00:00:00Z" },
  },
];

export const mockBanners = [
  { id: "banner-0", title_ar: "شحن مجاني للطلبات فوق 5,000 ج.م — دفع عند الاستلام", title_en: "Free shipping on orders over EGP 5,000 — cash on delivery", subtitle_ar: null, subtitle_en: null, image_url: null, link_url: "/products", sort_order: 0, is_active: true, type: "announcement" as const },
  { id: "banner-0b", title_ar: "ضمان أصلي على كل الأجهزة", title_en: "Genuine warranty on every device", subtitle_ar: null, subtitle_en: null, image_url: null, link_url: null, sort_order: 1, is_active: true, type: "announcement" as const },
  { id: "banner-0c", title_ar: "تقسيط واستلام فوري من الفروع", title_en: "Installments and same-day pickup from stores", subtitle_ar: null, subtitle_en: null, image_url: null, link_url: null, sort_order: 2, is_active: true, type: "announcement" as const },
  { id: "banner-1", title_ar: "عروض الربيع", title_en: "Spring offers", subtitle_ar: "خصومات حتى 20% على الهواتف", subtitle_en: "Up to 20% off phones", image_url: "/placeholder-banner.svg", link_url: "/categories/smartphones", sort_order: 0, is_active: true, type: "hero" as const },
  { id: "banner-1b", title_ar: "أجهزة محمولة", title_en: "Portable devices", subtitle_ar: null, subtitle_en: null, image_url: "/placeholder-banner.svg", link_url: "/categories/laptops", sort_order: 1, is_active: true, type: "hero" as const },
  { id: "banner-2", title_ar: "ماك بوك إير M4", title_en: "MacBook Air M4", subtitle_ar: "الجديد وصل — اطلب الآن", subtitle_en: "Just arrived — order now", image_url: "/placeholder-banner.svg", link_url: "/products/macbook-air-m4", sort_order: 0, is_active: true, type: "offer" as const },
  { id: "banner-3", title_ar: "سماعات", title_en: "Headphones", subtitle_ar: "صوت أوضح يومياً", subtitle_en: "Clearer sound every day", image_url: "/placeholder-banner.svg", link_url: "/products", sort_order: 1, is_active: true, type: "offer" as const },
];

export const mockShippingRates = [
  { id: "ship-1", governorate: "القاهرة", rate_piasters: 5000 },
  { id: "ship-2", governorate: "الجيزة", rate_piasters: 5000 },
  { id: "ship-3", governorate: "الإسكندرية", rate_piasters: 7000 },
  { id: "ship-4", governorate: "الدقهلية", rate_piasters: 8000 },
  { id: "ship-5", governorate: "الشرقية", rate_piasters: 8000 },
  { id: "ship-6", governorate: "القليوبية", rate_piasters: 7000 },
  { id: "ship-7", governorate: "كفر الشيخ", rate_piasters: 8000 },
  { id: "ship-8", governorate: "الغربية", rate_piasters: 8000 },
  { id: "ship-9", governorate: "المنوفية", rate_piasters: 8000 },
  { id: "ship-10", governorate: "البحيرة", rate_piasters: 8000 },
  { id: "ship-11", governorate: "دمياط", rate_piasters: 8000 },
  { id: "ship-12", governorate: "بورسعيد", rate_piasters: 8000 },
  { id: "ship-13", governorate: "الإسماعيلية", rate_piasters: 8000 },
  { id: "ship-14", governorate: "السويس", rate_piasters: 8000 },
  { id: "ship-15", governorate: "شمال سيناء", rate_piasters: 8000 },
  { id: "ship-16", governorate: "جنوب سيناء", rate_piasters: 8000 },
  { id: "ship-17", governorate: "بني سويف", rate_piasters: 8000 },
  { id: "ship-18", governorate: "الفيوم", rate_piasters: 8000 },
  { id: "ship-19", governorate: "المنيا", rate_piasters: 8000 },
  { id: "ship-20", governorate: "أسيوط", rate_piasters: 8000 },
  { id: "ship-21", governorate: "سوهاج", rate_piasters: 8000 },
  { id: "ship-22", governorate: "قنا", rate_piasters: 8000 },
  { id: "ship-23", governorate: "الأقصر", rate_piasters: 8000 },
  { id: "ship-24", governorate: "أسوان", rate_piasters: 8000 },
  { id: "ship-25", governorate: "البحر الأحمر", rate_piasters: 8000 },
  { id: "ship-26", governorate: "الوادي الجديد", rate_piasters: 8000 },
  { id: "ship-27", governorate: "مطروح", rate_piasters: 8000 },
];

export const mockPromotions = [
  { id: "promo-1", code: "DOLY10", discount_type: "percentage" as const, discount_value: 10, min_order_piasters: 100000, max_uses: 100, used_count: 5, is_active: true, expires_at: "2026-12-31T23:59:59Z", created_at: "2026-01-01T00:00:00Z" },
];
