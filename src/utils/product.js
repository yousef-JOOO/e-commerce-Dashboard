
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
  rating: Number(p.rating ?? p.averageRating ?? 0),
  reviews: Number(p.reviewsCount ?? p.numReviews ?? 0),
  stock: Number(p.stock ?? p.quantity ?? 0),
  description: p.description ?? "",
  shortDescription: p.shortDescription ?? "",
  discountPrice: p.discountPrice ?? "",
  sku: p.sku ?? "",
  tags: Array.isArray(p.tags)
    ? p.tags
    : typeof p.tags === "string" && p.tags
      ? p.tags.split(",").map((t) => t.trim())
      : [],
  featured: Boolean(p.featured ?? p.isFeatured ?? false),
  active: Boolean(p.active ?? p.isActive ?? true),
  subcategory: p.subcategory?.name ?? p.subcategory ?? "",
  brand: p.brand?.name ?? p.brand ?? "",

  // Keep the complete image object to preserve public_id
  images: Array.isArray(p.images)
  ? p.images.map((img) =>
      typeof img === "string"
        ? { url: img, public_id: null }
        : img
    )
  : [],

image:
  p.image?.url ??
  p.imageUrl ??
  (typeof p.images?.[0] === "object"
    ? p.images[0]?.url
    : p.images?.[0]) ??
  p.thumbnail ??
  "",
});

export const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home",
  "Beauty",
  "Sports",
  "Books",
  "Other",
];

export function buildProductPayload(fields, gallery) {
  const cleanFields = { ...fields };

  // These fields are not accepted by the current update API
  delete cleanFields.active;

  if (!cleanFields.sku?.trim()) {
    delete cleanFields.sku;
  }

  if (!cleanFields.brand?.trim()) {
    delete cleanFields.brand;
  }

  if (!cleanFields.subcategory?.trim()) {
    delete cleanFields.subcategory;
  }

  const keptImages = gallery
    .filter((g) => !g.file)
    .map((g) => ({
      public_id: g.original?.public_id,
      url: g.src,
    }));

  const newFiles = gallery.filter((g) => g.file);

  if (!newFiles.length) {
    return {
      ...cleanFields,
      images: keptImages,
    };
  }

  const form = new FormData();

  Object.entries(cleanFields).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      form.append(key, JSON.stringify(value));
    } else {
      form.append(key, value);
    }
  });

  form.append("existingImages", JSON.stringify(keptImages));

  newFiles.forEach((g) => {
    form.append("images", g.file);
  });

  return form;
}
