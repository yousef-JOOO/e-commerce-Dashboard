
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateProduct } from "../../../APIS/product.api";
import {
  buildProductPayload,
  CATEGORIES,
} from "../../../utils/product";
import "./QuickEditModal.css";

const Icon = ({ d, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const IMG_PLUS =
  "M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7M16 5h6M19 2v6M21 15l-5-5L5 21M8.5 8.5h.01";

const CLOSE = "M18 6L6 18M6 6l12 12";

let uid = 0;
const nextKey = () => `qe-${++uid}`;

const Req = () => <b className="qe-req"> *</b>;

export default function QuickEditModal({ product, onClose, onSaved }) {
  const fileInput = useRef(null);

  // Keep original image objects, including public_id
  const initialImages = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const [gallery, setGallery] = useState(() =>
    initialImages.map((image) => ({
      key: nextKey(),
      src: typeof image === "string" ? image : image.url,
      original: typeof image === "object" ? image : null,
      file: null,
    }))
  );

  const [selected, setSelected] = useState(() => new Set());

  const categories = CATEGORIES.some(
    (c) => c.toLowerCase() === String(product.category).toLowerCase()
  )
    ? CATEGORIES
    : [product.category, ...CATEGORIES];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: product.name ?? "",
      shortDescription: product.shortDescription ?? "",
      description: product.description ?? "",
      price: product.price ?? 0,
      discountPrice: product.discountPrice ?? "",
      stock: product.stock ?? 0,
      sku: product.sku ?? "",
      category:
        categories.find(
          (c) =>
            c.toLowerCase() ===
            String(product.category).toLowerCase()
        ) ?? categories[0],
      subcategory: product.subcategory ?? "",
      brand: product.brand ?? "",
      tags: (product.tags ?? []).join(", "),
      featured: Boolean(product.featured),
    },
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Release temporary image URLs when the modal closes
  useEffect(() => {
    return () => {
      gallery.forEach((g) => {
        if (g.file) URL.revokeObjectURL(g.src);
      });
    };
  }, [gallery]);

  const addFiles = (e) => {
    const files = Array.from(e.target.files ?? []);

    e.target.value = "";

    setGallery((prev) => [
      ...prev,
      ...files.map((file) => ({
        key: nextKey(),
        src: URL.createObjectURL(file),
        original: null,
        file,
      })),
    ]);
  };

  const toggleSelect = (key) => {
    setSelected((prev) => {
      const next = new Set(prev);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  };

  const removeSelected = () => {
    gallery.forEach((g) => {
      if (selected.has(g.key) && g.file) {
        URL.revokeObjectURL(g.src);
      }
    });

    setGallery((prev) =>
      prev.filter((g) => !selected.has(g.key))
    );

    setSelected(new Set());
  };

  
async function onSubmit(values) {
  const fields = {
    name: values.name.trim(),
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    price: Number(values.price),
    discountPrice:
      values.discountPrice === "" ? 0 : Number(values.discountPrice),
    stock: Number(values.stock),
    category: values.category,
    tags: values.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    featured: Boolean(values.featured),
  };

  if (values.sku?.trim()) {
    fields.sku = values.sku.trim();
  }

  if (values.subcategory?.trim()) {
    fields.subcategory = values.subcategory.trim();
  }

  if (values.brand?.trim()) {
    fields.brand = values.brand.trim();
  }

  try {
    console.log("PRODUCT:", product);
    console.log("GALLERY:", gallery);

    const payload = buildProductPayload(fields, gallery);

    console.log("UPDATE PAYLOAD:", payload);

    const response = await updateProduct(product.id, payload);

    console.log("UPDATE RESPONSE:", response.data);

    const updatedImages = gallery.map((g) => {
      if (g.original) {
        return { ...g.original, url: g.src };
      }

      return g.src;
    });

    onSaved({
      ...fields,
      oldPrice: product.oldPrice,
      images: updatedImages,
      image: gallery[0]?.src ?? product.image,
    });

    toast.success(`${fields.name} updated successfully`);
    onClose();
  } catch (err) {
    console.error("UPDATE ERROR:", err.response?.data ?? err);

    console.error(
      "VALIDATION ERRORS:",
      JSON.stringify(err.response?.data?.errors ?? [], null, 2)
    );

    toast.error(
      err.response?.data?.message ?? err.message ?? "Update failed"
    );
  }
}


  return (
    <div
      className="modal-backdrop qe-backdrop"
      onMouseDown={onClose}
    >
      <div
        className="qe-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Edit Product"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="qe-head">
          <h3>
            <i className="qe-dot" /> Edit Product
          </h3>

          <button
            type="button"
            className="qe-close"
            onClick={onClose}
            aria-label="Close"
          >
            <Icon d={CLOSE} />
          </button>
        </div>

        <form
          className="qe-body"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="qe-left">
            <div className="qe-gal-head">
              <span className="qe-gal-ico">
                <Icon d={IMG_PLUS} size={20} />
              </span>

              <div>
                <strong>Product Gallery</strong>
                <p>Upload and manage images</p>
              </div>
            </div>

            {gallery.length > 0 && (
              <div className="qe-thumbs">
                {gallery.map((g, i) => (
                  <button
                    type="button"
                    key={g.key}
                    className={`qe-thumb ${
                      selected.has(g.key) ? "is-selected" : ""
                    }`}
                    onClick={() => toggleSelect(g.key)}
                    aria-pressed={selected.has(g.key)}
                  >
                    <img
                      src={g.src}
                      alt={`Image ${i + 1}`}
                    />

                    <span>Image {i + 1}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="qe-drop"
              onClick={() => fileInput.current?.click()}
            >
              <Icon d={IMG_PLUS} size={26} />
              <strong>Click to upload images</strong>
              <span>PNG, JPG, WEBP</span>
            </button>

            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              onChange={addFiles}
            />

            <button
              type="button"
              className="qe-remove"
              disabled={selected.size === 0}
              onClick={removeSelected}
            >
              <Icon d={CLOSE} size={13} /> Remove
            </button>
          </div>

          <div className="qe-right">
            <label className="qe-field">
              <span>
                Product Name<Req />
              </span>

              <input
                type="text"
                {...register("name", {
                  required: "Name is required",
                })}
              />

              {errors.name && (
                <em>{errors.name.message}</em>
              )}
            </label>

            <label className="qe-field">
              <span>
                Short Description<Req />
              </span>

              <input
                type="text"
                {...register("shortDescription", {
                  required: "Short description is required",
                })}
              />

              {errors.shortDescription && (
                <em>{errors.shortDescription.message}</em>
              )}
            </label>

            <label className="qe-field">
              <span>
                Description<Req />
              </span>

              <textarea
                rows="4"
                {...register("description", {
                  required: "Description is required",
                })}
              />

              {errors.description && (
                <em>{errors.description.message}</em>
              )}
            </label>

            <div className="qe-row">
              <label className="qe-field">
                <span>Price</span>

                <input
                  type="number"
                  min="0"
                  step="any"
                  {...register("price", {
                    valueAsNumber: true,
                    required: "Price is required",
                    min: {
                      value: 0,
                      message: "Must be 0 or more",
                    },
                  })}
                />

                {errors.price && (
                  <em>{errors.price.message}</em>
                )}
              </label>

              <label className="qe-field">
                <span>Discount Price</span>

                <input
                  type="number"
                  min="0"
                  step="any"
                  {...register("discountPrice", {
                    setValueAs: (v) =>
                      v === "" || v == null ? "" : Number(v),
                  })}
                />
              </label>
            </div>

            <div className="qe-row">
              <label className="qe-field">
                <span>Stock</span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  {...register("stock", {
                    valueAsNumber: true,
                    required: "Stock is required",
                    min: {
                      value: 0,
                      message: "Must be 0 or more",
                    },
                  })}
                />

                {errors.stock && (
                  <em>{errors.stock.message}</em>
                )}
              </label>

              <label className="qe-field">
                <span>SKU</span>

                <input
                  type="text"
                  {...register("sku")}
                />
              </label>
            </div>

            <div className="qe-row">
              <label className="qe-field">
                <span>Category</span>

                <select {...register("category")}>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="qe-field">
                <span>Subcategory</span>

                <input
                  type="text"
                  {...register("subcategory")}
                />
              </label>
            </div>

            <div className="qe-row">
              <label className="qe-field">
                <span>Brand</span>

                <input
                  type="text"
                  {...register("brand")}
                />
              </label>

              <label className="qe-field">
                <span>Tags</span>

                <input
                  type="text"
                  placeholder="comma, separated"
                  {...register("tags")}
                />
              </label>
            </div>

            <div className="qe-toggles">
              <label className="qe-toggle">
                <input
                  type="checkbox"
                  {...register("featured")}
                />
                <i /> Featured
              </label>
            </div>
          </div>

          <div className="qe-foot">
            <button
              type="button"
              className="qe-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="qe-save"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
