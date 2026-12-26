-- New hosted projects do not default-grant writes to authenticated.
-- Admin dashboard uses the signed-in user; RLS still requires private.is_admin().

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.brands,
  public.products,
  public.product_variants,
  public.product_images,
  public.attribute_definitions,
  public.variant_attribute_values,
  public.inventory_movements,
  public.promotions,
  public.promotion_usages,
  public.orders,
  public.order_items,
  public.order_status_history,
  public.homepage_banners,
  public.shipping_rates,
  public.settings,
  public.profiles,
  public.user_roles
TO authenticated;
