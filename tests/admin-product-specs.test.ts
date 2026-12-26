import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const actions = readFileSync("lib/admin/actions.ts", "utf8");
const productsPage = readFileSync("app/(admin)/admin/products/page.tsx", "utf8");
const productForm = readFileSync("components/admin/catalog-forms.tsx", "utf8");
const productSpecsField = readFileSync("components/admin/product-specs-field.tsx", "utf8");
const productGallery = readFileSync("components/admin/product-gallery.tsx", "utf8");
const queries = readFileSync("lib/admin/queries.ts", "utf8");
const catalog = readFileSync("lib/catalog/index.ts", "utf8");

describe("saveProduct document persist", () => {
  it("parses specs and writes document on insert and update", () => {
    expect(actions).toContain("parseSpecsFromFormData");
    expect(actions).toContain("const document = parseSpecsFromFormData(formData)");
    expect(actions).toContain("document: document as unknown as Json");
    expect(actions).toMatch(/from\("products"\)\.update\(productPayload\)/);
    expect(actions).toMatch(/from\("products"\)\.insert\(productPayload\)/);
  });
});

describe("deleteProduct hard delete", () => {
  it("hard-deletes products and blocks when linked to orders", () => {
    expect(actions).toContain('redirect("/admin/products?notice=product-deleted")');
    expect(actions).not.toContain("archiveBecauseLinked");
    expect(actions).toContain("لا يمكن حذف المنتج لأنه مرتبط بطلبات");
    expect(actions).toContain('from("cart_items").delete().in("variant_id", variantIds)');
    expect(actions).toContain('from("inventory_movements").delete().in("variant_id", variantIds)');
    expect(productForm).toContain("useFormToast(state, messages.admin.productDeleted)");
    expect(productsPage).toContain("DeleteProductForm");
  });
});

describe("easier product create form", () => {
  it("auto-generates slug and SKU on create and uses pounds for price", () => {
    expect(actions).toContain("slugifyFromNameEn");
    expect(actions).toContain("uniqueProductSlug");
    expect(actions).toContain("generateProductSku");
    expect(actions).toContain('readString(formData, "price_pounds")');
    expect(actions).toContain("readPoundsToPiasters(priceRaw)");
    expect(actions).toContain('"السعر غير صالح"');
    expect(productForm).toContain('name="price_pounds"');
    expect(productForm).not.toContain('name="price_piasters"');
    expect(productForm).not.toContain('name="slug" defaultValue={product?.slug}');
    expect(productForm).toMatch(/product \? \([\s\S]*name="slug"/);
    expect(productForm).not.toMatch(/!product[\s\S]*name="sku"/);
  });

  it("renders spec cards and a visible product images section", () => {
    expect(productSpecsField).toContain("specCardTitle");
    expect(productSpecsField).toContain("specColumnAr");
    expect(productSpecsField).toContain("initial.length > 0 ? initial : []");
    expect(productGallery).toContain("productImages");
    expect(productGallery).toContain("chooseImage");
    expect(productGallery).toContain("messages.admin.delete");
    expect(productGallery).toContain("border-2 border-ash-border");
  });
});

describe("admin product editor", () => {
  it("remounts the form, fetches by id, and hydrates specs", () => {
    expect(productsPage).toContain("key={editing?.id ?? \"new\"}");
    expect(productsPage).toContain("getAdminProductById");
    expect(productsPage).toContain("border-t-2");
    expect(productsPage).toContain("border-t-category-blue");
    expect(productForm).toContain("ProductSpecsField");
    expect(productForm).toContain("useFormToast(state, messages.admin.saveProduct)");
    expect(queries).toContain("document");
    expect(queries).toContain("specs: parseProductDocument(product.document).specs");
    expect(catalog).toContain("document");
    expect(catalog).toContain("specs: document.specs");
  });
});
