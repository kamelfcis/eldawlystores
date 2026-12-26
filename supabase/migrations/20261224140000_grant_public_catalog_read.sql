-- New hosted projects no longer default-grant table privileges to anon.
-- Catalog pages and guest checkout need SELECT on public catalog tables.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON TABLE
  public.categories,
  public.brands,
  public.products,
  public.product_images,
  public.attribute_definitions,
  public.variant_attribute_values,
  public.homepage_banners,
  public.shipping_rates,
  public.promotions,
  public.settings
TO anon, authenticated;

GRANT SELECT ON TABLE
  public.profiles,
  public.user_roles,
  public.orders,
  public.order_items,
  public.order_status_history
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.carts,
  public.cart_items,
  public.addresses
TO authenticated;
