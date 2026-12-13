const CATEGORY_AR_TO_EN = {
  "اجهزة الكترونية": "Electronics",
  "أجهزة إلكترونية": "Electronics",
  "اجهزة إلكترونية": "Electronics",
  "أجهزة الكترونية": "Electronics",
};
export const translateCategory = (name) =>
  CATEGORY_AR_TO_EN[String(name).trim()] ?? name;

export const normalizeProduct = (p) => ({
  id: p._id ?? p.id,
  name: p.name ?? p.title ?? "Unnamed product",
  category: translateCategory(p.category?.name ?? p.category ?? "other"),
  price: Number(p.price ?? 0), 
  oldPrice: p.oldPrice ? Number(p.oldPrice) : null, 
  rating: Number(p.rating ?? 0),
  reviews: Number(p.reviewsCount ?? p.numReviews ?? 0),
  stock: Number(p.stock ?? p.quantity ?? 0),
  description: p.description ?? "",
  shortDescription: p.shortDescription ?? "",
  discountPrice: p.discountPrice ?? "",
  sku: p.sku ?? "",
  tags: Array.isArray(p.tags) ? p.tags : typeof p.tags === "string" && p.tags ? p.tags.split(",").map((t) => t.trim()) : [],
  featured: Boolean(p.featured ?? p.isFeatured ?? false),
  active: Boolean(p.active ?? p.isActive ?? true),
  subcategory: p.subcategory?.name ?? p.subcategory ?? "",
  brand: p.brand?.name ?? p.brand ?? "",
  images: (Array.isArray(p.images) ? p.images : [])
    .map((i) => i?.url ?? i)
    .filter((i) => typeof i === "string" && i),
  image:
    p.image?.url ??
    p.imageUrl ??
    p.images?.[0]?.url ??
    p.images?.[0] ??
    p.thumbnail ??
    "",
});


export const CATEGORIES = ["Electronics", "Fashion", "Home", "Beauty", "Sports", "Books", "Other"];

// gallery: [{ src, file }]  (file = a newly picked File, otherwise an existing image URL)
// Sends JSON when there are no new files, otherwise multipart FormData.
export function buildProductPayload(fields, gallery) {
  const keptImages = gallery.filter((g) => !g.file).map((g) => g.src);
  const newFiles = gallery.filter((g) => g.file).map((g) => g.file);
  if (!newFiles.length) return { ...fields, images: keptImages };

  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((item) => form.append(k, item));
    else form.append(k, v);
  });
  form.append("existingImages", JSON.stringify(keptImages));
  newFiles.forEach((f) => form.append("images", f));
  return form;
}
