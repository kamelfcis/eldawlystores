"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingButton } from "@/components/loading/loading-button";
import { useFormToast } from "@/lib/feedback/use-form-toast";
import { Input } from "@/components/ui/input";
import {
  archiveProduct,
  deleteBanner,
  deleteBrand,
  deleteCategory,
  deleteProduct,
  deletePromotion,
  moveBanner,
  saveBanner,
  saveBrand,
  saveCategory,
  saveProduct,
  savePromotion,
} from "@/lib/admin/actions";
import { formatMoney, piastersToPounds } from "@/lib/money";
import type { BannerType, ProductStatus } from "@/lib/types/database";
import type { AdminCategoryOption } from "@/lib/admin/queries";
import { DestinationPicker } from "./destination-picker";
import { ImageUrlField } from "./image-url-field";
import { ConfirmButton, Field, initialFormState, selectClass } from "./form-bits";
import { ProductGalleryField, galleryFromImages } from "./product-gallery";
import { ProductSpecsField } from "./product-specs-field";
import type { ProductSpec } from "@/lib/catalog/product-specs";
import { useI18n } from "@/components/i18n/locale-provider";

export interface AdminOption {
  id: string;
  label: string;
}

export interface ProductFormValues {
  id: string;
  name_ar: string;
  name_en: string | null;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  category_id: string;
  brand_id: string | null;
  status: ProductStatus;
  variantId: string;
  sku: string;
  price_piasters: number;
  compare_at_piasters: number | null;
  stock: number;
  images: Array<{ id: string; url: string; sort_order: number }>;
  specs: ProductSpec[];
}

export function ProductForm({
  categories,
  brands,
  product,
  r2Enabled,
  view,
}: {
  categories: AdminOption[];
  brands: AdminOption[];
  product?: ProductFormValues;
  r2Enabled: boolean;
  view: "cards" | "table";
}) {
  const [state, action] = useActionState(saveProduct, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.saveProduct);
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.saved || !formRef.current) return;
    const slugValue = new FormData(formRef.current).get("slug");
    const slug = typeof slugValue === "string" ? slugValue.trim().toLowerCase() : "";
    if (slug) void queryClient.invalidateQueries({ queryKey: ["product", slug] });
    void queryClient.invalidateQueries({ queryKey: ["products"] });
  }, [state, queryClient]);

  return (
    <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2">
      {product ? <input type="hidden" name="productId" value={product.id} /> : null}
      {product?.variantId ? <input type="hidden" name="variantId" value={product.variantId} /> : null}
      <input type="hidden" name="view" value={view} />
      <Field label={messages.admin.nameAr}>
        <Input name="name_ar" defaultValue={product?.name_ar} required />
      </Field>
      <Field label={messages.admin.nameEn}>
        <Input name="name_en" defaultValue={product?.name_en ?? ""} required />
      </Field>
      {product ? (
        <Field label={messages.admin.slug}>
          <Input name="slug" defaultValue={product.slug} readOnly className="bg-fog font-mono" aria-readonly />
        </Field>
      ) : null}
      <Field label={messages.admin.descriptionAr}>
        <Input name="description_ar" defaultValue={product?.description_ar ?? ""} />
      </Field>
      <Field label={messages.admin.descriptionEn}>
        <Input name="description_en" defaultValue={product?.description_en ?? ""} />
      </Field>
      <Field label={messages.admin.category}>
        <select name="category_id" defaultValue={product?.category_id ?? ""} className={selectClass} required>
          <option value="">{messages.admin.chooseCategory}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={messages.admin.brand}>
        <select name="brand_id" defaultValue={product?.brand_id ?? ""} className={selectClass}>
          <option value="">{messages.admin.noBrand}</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={messages.admin.status}>
        <select name="status" defaultValue={product?.status ?? "active"} className={selectClass}>
          <option value="active">{messages.admin.active}</option>
          <option value="draft">{messages.admin.draft}</option>
          <option value="archived">{messages.admin.archived}</option>
        </select>
      </Field>
      {product ? (
        <Field label={messages.admin.sku}>
          <Input name="sku" defaultValue={product.sku} readOnly className="bg-fog font-mono" aria-readonly />
        </Field>
      ) : null}
      <Field label={messages.admin.pricePounds}>
        <Input
          name="price_pounds"
          dir="ltr"
          lang="en"
          inputMode="decimal"
          defaultValue={poundsInputValue(product?.price_piasters ?? 0) || "0"}
          required
        />
      </Field>
      <Field label={messages.admin.compareAtPounds}>
        <Input
          name="compare_at_pounds"
          dir="ltr"
          lang="en"
          inputMode="decimal"
          defaultValue={poundsInputValue(product?.compare_at_piasters ?? undefined)}
        />
      </Field>
      <Field label={messages.admin.stock}>
        <Input name="stock" type="number" min={0} step={1} defaultValue={product?.stock ?? 0} required />
      </Field>
      <ProductSpecsField initial={product?.specs ?? []} />
      <ProductGalleryField initial={galleryFromImages(product?.images ?? [])} r2Enabled={r2Enabled} />
      <div className="flex items-center gap-3 sm:col-span-2">
        <LoadingButton type="submit" pendingLabel={product ? messages.common.saving : messages.admin.adding}>
          {product ? messages.admin.saveEdit : messages.admin.addProduct}
        </LoadingButton>
      </div>
    </form>
  );
}

export function ArchiveProductForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(archiveProduct, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.productArchived);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="productId" value={productId} />
      <ConfirmButton message={messages.admin.archiveProductConfirm} variant="quiet">
        {messages.admin.archiveProduct}
      </ConfirmButton>
    </form>
  );
}

export function DeleteProductForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(deleteProduct, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.productDeleted);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="productId" value={productId} />
      <ConfirmButton message={messages.admin.deleteProductConfirm}>{messages.admin.delete}</ConfirmButton>
    </form>
  );
}

export interface CategoryValues {
  id: string;
  name_ar: string;
  name_en: string | null;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  image_url?: string | null;
  sort_order: number;
}

export function CategoryForm({ category, r2Enabled }: { category?: CategoryValues; r2Enabled: boolean }) {
  const [state, action] = useActionState(saveCategory, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.categorySaved);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <Field label={messages.admin.nameAr}>
        <Input name="name_ar" defaultValue={category?.name_ar} required />
      </Field>
      <Field label={messages.admin.nameEn}>
        <Input name="name_en" defaultValue={category?.name_en ?? ""} required />
      </Field>
      <Field label={messages.admin.slug}>
        <Input name="slug" defaultValue={category?.slug} placeholder="smartphones" required />
      </Field>
      <Field label={messages.admin.descriptionAr}>
        <Input name="description_ar" defaultValue={category?.description_ar ?? ""} />
      </Field>
      <Field label={messages.admin.descriptionEn}>
        <Input name="description_en" defaultValue={category?.description_en ?? ""} />
      </Field>
      <Field label={messages.admin.sortOrder}>
        <Input name="sort_order" type="number" min={0} step={1} defaultValue={category?.sort_order ?? 0} />
      </Field>
      <div className="sm:col-span-2">
        <Field label={messages.admin.categoryImage}>
          <ImageUrlField
            name="image_url"
            defaultValue={category?.image_url ?? ""}
            r2Enabled={r2Enabled}
            placeholder="https://"
            folder="categories"
            hint={messages.admin.categoryImageHint}
          />
        </Field>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <LoadingButton type="submit" pendingLabel={category ? messages.common.saving : messages.admin.adding}>
          {category ? messages.admin.saveCategory : messages.admin.addCategory}
        </LoadingButton>
      </div>
    </form>
  );
}

export function DeleteCategoryForm({ id }: { id: string }) {
  const [state, action] = useActionState(deleteCategory, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.categoryDeleted);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="id" value={id} />
      <ConfirmButton message={messages.admin.deleteCategoryConfirm}>{messages.admin.delete}</ConfirmButton>
    </form>
  );
}

export interface BrandValues {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string;
  logo_url: string | null;
}

export function BrandForm({ brand, r2Enabled }: { brand?: BrandValues; r2Enabled: boolean }) {
  const [state, action] = useActionState(saveBrand, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.brandSaved);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {brand ? <input type="hidden" name="id" value={brand.id} /> : null}
      <Field label={messages.admin.nameEn}>
        <Input name="name" defaultValue={brand?.name} required />
      </Field>
      <Field label={messages.admin.nameAr}>
        <Input name="name_ar" defaultValue={brand?.name_ar ?? ""} required />
      </Field>
      <Field label={messages.admin.slug}>
        <Input name="slug" defaultValue={brand?.slug} placeholder="apple" required />
      </Field>
      <div className="sm:col-span-2">
        <Field label={messages.admin.logoUrl}>
          <ImageUrlField
            name="logo_url"
            defaultValue={brand?.logo_url ?? ""}
            r2Enabled={r2Enabled}
            placeholder="https://"
            folder="brands"
            hint={messages.admin.logoHint}
          />
        </Field>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <LoadingButton type="submit" pendingLabel={brand ? messages.common.saving : messages.admin.adding}>
          {brand ? messages.admin.saveBrand : messages.admin.addBrand}
        </LoadingButton>
      </div>
    </form>
  );
}

export function DeleteBrandForm({ id }: { id: string }) {
  const [state, action] = useActionState(deleteBrand, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.brandDeleted);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="id" value={id} />
      <ConfirmButton message={messages.admin.deleteBrandConfirm}>{messages.admin.delete}</ConfirmButton>
    </form>
  );
}

export interface PromotionValues {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_piasters: number;
  max_uses: number | null;
  is_active: boolean;
  expires_at: string | null;
}

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function poundsInputValue(piasters: number | undefined): string {
  if (piasters == null || piasters === 0) return "";
  return String(piastersToPounds(piasters));
}

export function PromotionForm({ promotion }: { promotion?: PromotionValues }) {
  const [state, action] = useActionState(savePromotion, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.promotionSaved);
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(promotion?.discount_type ?? "percentage");
  const [percentValue, setPercentValue] = useState(
    promotion?.discount_type === "percentage" ? String(promotion.discount_value) : ""
  );
  const [fixedValue, setFixedValue] = useState(
    promotion?.discount_type === "fixed" ? poundsInputValue(promotion.discount_value) : ""
  );
  const [active, setActive] = useState(promotion?.is_active ?? true);
  const [expiresAt, setExpiresAt] = useState(toLocalInput(promotion?.expires_at ?? null));
  const expiryPast = Boolean(expiresAt && !Number.isNaN(new Date(expiresAt).getTime()) && new Date(expiresAt) < new Date());

  return (
    <div>
      <h2 className="mb-1 text-[14px] font-bold tracking-[0.038em] text-carbon-ink">
        {promotion ? messages.admin.editPromotion : messages.admin.newPromotion}
      </h2>
      <p className="mb-3 text-[14px] text-graphite">{messages.admin.promotionLead}</p>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        {promotion ? <input type="hidden" name="id" value={promotion.id} /> : null}
        <Field label={messages.admin.code}>
          <Input name="code" dir="ltr" lang="en" className="font-mono" defaultValue={promotion?.code} required />
        </Field>
        <Field label={messages.admin.type}>
          <select
            name="discount_type"
            value={discountType}
            onChange={(event) => setDiscountType(event.target.value === "fixed" ? "fixed" : "percentage")}
            className={selectClass}
          >
            <option value="percentage">{messages.admin.percentage}</option>
            <option value="fixed">{messages.admin.fixedDiscount}</option>
          </select>
        </Field>
        {discountType === "percentage" ? (
          <Field label={messages.admin.percentValue}>
            <Input
              name="discount_value"
              dir="ltr"
              lang="en"
              inputMode="numeric"
              value={percentValue}
              onChange={(event) => setPercentValue(event.target.value)}
              required
            />
          </Field>
        ) : (
          <Field label={messages.admin.discountValue}>
            <div className="flex items-center gap-2">
              <Input
                name="discount_value"
                dir="ltr"
                lang="en"
                inputMode="decimal"
                value={fixedValue}
                onChange={(event) => setFixedValue(event.target.value)}
                required
              />
              <span className="shrink-0 text-[14px] text-graphite">{messages.admin.egp}</span>
            </div>
          </Field>
        )}
        <Field label={messages.admin.minOrder}>
          <div className="flex items-center gap-2">
            <Input
              name="min_order_pounds"
              dir="ltr"
              lang="en"
              inputMode="decimal"
              defaultValue={poundsInputValue(promotion?.min_order_piasters)}
            />
            <span className="shrink-0 text-[14px] text-graphite">{messages.admin.egp}</span>
          </div>
        </Field>
        <Field label={messages.admin.maxUses}>
          <Input name="max_uses" dir="ltr" lang="en" inputMode="numeric" defaultValue={promotion?.max_uses ?? ""} placeholder={messages.admin.noLimit} />
        </Field>
        <Field label={messages.admin.expiresAt}>
          <Input
            name="expires_at"
            type="datetime-local"
            dir="ltr"
            lang="en"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
          />
          {expiryPast ? <span className="block text-[12px] text-graphite">{messages.admin.expiryPast}</span> : null}
        </Field>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <span
            className={`inline-flex min-h-6 items-center rounded-full border px-2 text-[12px] ${
              active
                ? "border-carbon-ink bg-carbon-ink text-paper-white"
                : "border-ash-border bg-paper-white text-graphite"
            }`}
          >
            {active ? messages.admin.enabled : messages.admin.disabled}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={messages.admin.enablePromotion}
            title={active ? messages.admin.disablePromotion : messages.admin.enablePromotion}
            className={`inline-flex h-10 min-h-10 w-12 shrink-0 items-center rounded-full border px-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink ${
              active ? "justify-end border-carbon-ink bg-carbon-ink" : "justify-start border-ash-border bg-fog"
            }`}
            onClick={() => setActive((current) => !current)}
          >
            <span className="sr-only">{active ? messages.admin.disablePromotion : messages.admin.enablePromotion}</span>
            <span className="block size-7 rounded-full bg-paper-white" />
          </button>
          <input type="hidden" name="is_active" value={active ? "true" : "false"} />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <LoadingButton type="submit" className="h-10" pendingLabel={promotion ? messages.common.saving : messages.admin.adding}>
            {promotion ? messages.admin.savePromotion : messages.admin.addPromotion}
          </LoadingButton>
        </div>
      </form>
    </div>
  );
}

export function DeletePromotionForm({ id }: { id: string }) {
  const [state, action] = useActionState(deletePromotion, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.promotionDeleted);
  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="id" value={id} />
      <ConfirmButton message={messages.admin.deletePromotionConfirm}>{messages.admin.delete}</ConfirmButton>
    </form>
  );
}

function savedBannerMessage(type: BannerType, messages: ReturnType<typeof useI18n>["messages"]) {
  if (type === "hero") return messages.admin.heroSaved;
  if (type === "announcement") return messages.admin.announcementSaved;
  return messages.admin.offerSaved;
}

export interface BannerFormValues {
  id: string;
  title_ar: string;
  title_en?: string | null;
  subtitle_ar?: string | null;
  subtitle_en?: string | null;
  link_url: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  type: BannerType;
}

export function BannerForm({
  banner,
  r2Enabled,
  bannerType,
  categories,
}: {
  banner?: BannerFormValues;
  r2Enabled: boolean;
  bannerType: BannerType;
  categories: AdminCategoryOption[];
}) {
  const [state, action] = useActionState(saveBanner, initialFormState);
  const { messages } = useI18n();
  const router = useRouter();
  const type = banner?.type ?? bannerType;
  const [titleAr, setTitleAr] = useState(banner?.title_ar ?? "");
  const [titleEn, setTitleEn] = useState(banner?.title_en ?? "");
  const [subtitleAr, setSubtitleAr] = useState(banner?.subtitle_ar ?? "");
  const [subtitleEn, setSubtitleEn] = useState(banner?.subtitle_en ?? "");
  const [linkUrl, setLinkUrl] = useState(banner?.link_url ?? "");
  const [sortOrder, setSortOrder] = useState(String(banner?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(banner?.is_active ?? true);
  const [imageUrl, setImageUrl] = useState(banner?.image_url ?? "");
  const formKey = banner?.id ?? `new-${type}`;

  useFormToast(state, savedBannerMessage(type, messages), () => router.replace(`/admin/homepage#${type}`));
  const imageLabel = type === "hero" ? messages.admin.heroImage : type === "announcement" ? messages.admin.optionalImage : messages.admin.imageUrl;
  const imageHint =
    type === "hero"
      ? messages.admin.heroHint
      : type === "offer"
        ? messages.admin.offerHint
        : messages.admin.announcementHint;
  const previewClassName =
    type === "hero"
      ? "aspect-video w-full max-w-md overflow-hidden rounded-[8px] border border-mist bg-fog"
      : type === "announcement"
        ? "h-9 w-[72px] overflow-hidden rounded-[4px] border border-mist bg-paper-white p-0.5"
        : "aspect-[4/5] w-full max-w-[160px] overflow-hidden rounded-[8px] border border-mist bg-fog";
  const previewFit = type === "announcement" ? "contain" : "cover";

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {banner ? <input type="hidden" name="id" value={banner.id} /> : null}
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="image_url" value={imageUrl} readOnly />
      <Field label={messages.admin.titleAr}>
        <Input name="title_ar" value={titleAr} onChange={(event) => setTitleAr(event.target.value)} required />
      </Field>
      <Field label={messages.admin.titleEn}>
        <Input name="title_en" value={titleEn} onChange={(event) => setTitleEn(event.target.value)} required />
      </Field>
      <Field label={messages.admin.subtitleAr}>
        <Input name="subtitle_ar" value={subtitleAr} onChange={(event) => setSubtitleAr(event.target.value)} />
      </Field>
      <Field label={messages.admin.subtitleEn}>
        <Input name="subtitle_en" value={subtitleEn} onChange={(event) => setSubtitleEn(event.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <DestinationPicker categories={categories} value={linkUrl} onChange={setLinkUrl} />
      </div>
      <Field label={messages.admin.sortOrder}>
        <Input
          name="sort_order"
          type="number"
          min={0}
          step={1}
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-[14px]">
        <input type="checkbox" name="is_active" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
        {messages.admin.active}
      </label>
      <div className="sm:col-span-2">
        <Field label={imageLabel}>
          <ImageUrlField
            key={formKey}
            resetKey={formKey}
            name="image_url_display"
            defaultValue={banner?.image_url ?? ""}
            r2Enabled={r2Enabled}
            placeholder="https://"
            folder="banners"
            hint={imageHint}
            previewClassName={previewClassName}
            previewFit={previewFit}
            onUrlChange={setImageUrl}
          />
        </Field>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <LoadingButton type="submit" pendingLabel={banner ? messages.common.saving : messages.admin.adding}>
          {banner ? messages.admin.saveBanner : messages.admin.addBanner}
        </LoadingButton>
      </div>
    </form>
  );
}

export function MoveBannerForm({ id, direction, disabled }: { id: string; direction: "up" | "down"; disabled?: boolean }) {
  const [state, action] = useActionState(moveBanner, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.orderUpdated);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <LoadingButton type="submit" variant="outline" disabled={disabled} pendingLabel={messages.admin.moving}>
        {direction === "up" ? messages.admin.moveUp : messages.admin.moveDown}
      </LoadingButton>
    </form>
  );
}

export function DeleteBannerForm({ id }: { id: string }) {
  const [state, action] = useActionState(deleteBanner, initialFormState);
  const { messages } = useI18n();
  useFormToast(state, messages.admin.deleted);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <ConfirmButton message={messages.admin.deleteBannerConfirm}>{messages.admin.delete}</ConfirmButton>
    </form>
  );
}

export function moneyBeside(piasters: number): string {
  return formatMoney(piasters);
}
