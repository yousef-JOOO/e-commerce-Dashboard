import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { normalizeProduct } from "../../utils/product";
import QuickEditModal from "../../components/layouts/quickedit/QuickEditModal";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {
  fetchProducts,
  addProduct,
  deleteProduct,
} from "../../APIS/product.api";

import "./ProductsPage.css";


const formatPrice = (n) =>
  "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2, useGrouping: false });

const Icon = ({ d, size = 18, fill = "none" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const SEARCH = "M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z";
const STAR =
  "M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z";
const PLUS = "M12 5v14M5 12h14";
const CLOSE = "M18 6L6 18M6 6l12 12";
const EYE = "M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z";
const EDIT = "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z";
const SLIDERS = "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6";
const TRASH = "M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6";

const PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop&q=85",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop&q=85",
];

const getProductImage = (product) => {
  if (typeof product.image === "string" && product.image.trim()) return product.image;
  const text = `${product.name} ${product.category}`.toLowerCase();
  if (/laptop|macbook|dell|computer|notebook|pc/.test(text)) return PRODUCT_IMAGES[1];
  if (/phone|iphone|mobile|samsung|smartphone/.test(text)) return PRODUCT_IMAGES[0];
  if (/watch|clock/.test(text)) return PRODUCT_IMAGES[3];
  if (/headphone|audio|earbud/.test(text)) return PRODUCT_IMAGES[4];
  const seed = [...String(product.id ?? product.name)].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return PRODUCT_IMAGES[seed % PRODUCT_IMAGES.length];
};

function ProductCard({ product, onView, onEdit, onQuickEdit, onDelete }) {
  const { name, category, subcategory, brand, price, discountPrice, stock, featured, tags } = product;
  const outOfStock = stock <= 0;
  const meta = [category, subcategory, brand].filter(Boolean).join(" · ");
  const blurb = product.shortDescription || product.description;
  const off = Number(discountPrice) > 0 ? Number(discountPrice) : 0;
  
  return (
    <article className="card bg-surface border border-sidebar-line">
      <div className="card-media">
   <Swiper
  key={product.id}
  modules={[Navigation, Pagination]}
  navigation={product.images?.length > 1}
  pagination={
    product.images?.length > 1
      ? { clickable: true }
      : false
  }
  spaceBetween={0}
  slidesPerView={1}
  loop={product.images?.length > 1}
  className="product-swiper"
>
  {product.images?.map((image, index) => (
    <SwiperSlide key={`${product.id}-${index}`}>
      <img
        className="product-image"
        src={typeof image === "string" ? image : image.url}        alt={`${name} - image ${index + 1}`}
      />
    </SwiperSlide>
  ))}
</Swiper>
        {featured && (
          <span className="badge-featured">
            <Icon d={STAR} size={13} /> Featured
          </span>
        )}

        <span className={`badge-stock ${outOfStock ? "out" : "in"}`}>
          {outOfStock ? "Out of Stock" : `${stock} in stock`}
        </span>
      </div>

      <div className="card-body">
        <h3 className="card-title text-ink" title={name}>
          {name}
        </h3>
        <p className="card-meta">{meta}</p>
        <p className="card-desc">{blurb}</p>

        <div className="price-row">
          <span className="price text-ink">{formatPrice(price)}</span>
          {off > 0 && <span className="off">−{formatPrice(off)} off</span>}
        </div>

        {tags?.length > 0 && (
          <div className="tags">
            {tags.map((t) => (
              <span key={t} className="tag bg-sidebar-line">{t}</span>
            ))}
          </div>
        )}

        <div className="card-actions">
          <button type="button" className="act bg-line border border-sidebar-line" onClick={() => onView(product)}>
            <Icon d={EYE} size={15} /> View
          </button>
          <button type="button" className="act bg-line border border-sidebar-line" onClick={() => onEdit(product)}>
            <Icon d={EDIT} size={15} /> Edit
          </button>
          <button type="button" className="act bg-line border border-sidebar-line" onClick={() => onQuickEdit(product)}>
            <Icon d={SLIDERS} size={15} /> Quick Edit
          </button>
          <div className="act-end">
            <button type="button" className="act act-danger" onClick={() => onDelete(product)}>
              <Icon d={TRASH} size={15} /> Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="modal-x" onClick={onClose} aria-label="Close">
            <Icon d={CLOSE} size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const EMPTY_FORM = {
  name: "",
  category: "",
  price: "",
  oldPrice: "",
  stock: "",
  image: "",
  description: "",
};

function AddProductModal({ onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY_FORM });

  return (
    <Modal title="Add Product" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            placeholder="Product name"
            {...register("name", { required: "Name is required" })}
          />
          {errors.name && <em>{errors.name.message}</em>}
        </label>

        <label className="field">
          <span>Category</span>
          <input
            type="text"
            placeholder="e.g. Electronics"
            {...register("category", { required: "Category is required" })}
          />
          {errors.category && <em>{errors.category.message}</em>}
        </label>

        <div className="field-row">
          <label className="field">
            <span>Price</span>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="0"
              {...register("price", {
                valueAsNumber: true,
                required: "Price is required",
                min: { value: 0, message: "Must be 0 or more" },
              })}
            />
            {errors.price && <em>{errors.price.message}</em>}
          </label>

          <label className="field">
            <span>Old Price (optional)</span>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="0"
              {...register("oldPrice", {
                setValueAs: (v) => (v === "" || v == null ? "" : Number(v)),
              })}
            />
          </label>

          <label className="field">
            <span>Stock</span>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="0"
              {...register("stock", {
                valueAsNumber: true,
                required: "Stock is required",
                min: { value: 0, message: "Must be 0 or more" },
              })}
            />
            {errors.stock && <em>{errors.stock.message}</em>}
          </label>
        </div>

        <label className="field">
          <span>Image URL (optional)</span>
          <input type="url" placeholder="https://..." {...register("image")} />
        </label>

        <label className="field">
          <span>Description (optional)</span>
          <textarea rows="3" placeholder="Product description" {...register("description")} />
        </label>

        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Add Product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ViewModal({ product, onClose }) {
  const { name, category, price, oldPrice, stock, rating, reviews, description } = product;
  return (
    <Modal title={name} onClose={onClose}>
      <img className="view-image" src={getProductImage(product)} alt={name} />
      <dl className="view-list">
        <dt>Category</dt>
        <dd>{category}</dd>
        <dt>Price</dt>
        <dd>
          {formatPrice(price)}
          {oldPrice > price && <span className="old-price"> {formatPrice(oldPrice)}</span>}
        </dd>
        <dt>Stock</dt>
        <dd>{stock > 0 ? `${stock} in stock` : "Out of stock"}</dd>
        <dt>Rating</dt>
        <dd>
          {rating} / 5 ({reviews} reviews)
        </dd>
        {description && (
          <>
            <dt>Description</dt>
            <dd>{description}</dd>
          </>
        )}
      </dl>
    </Modal>
  );
}

function DeleteModal({ product, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="Delete product" onClose={onClose}>
      <p className="confirm-text">
        Are you sure you want to delete <strong>{product.name}</strong>? This cannot be undone.
      </p>
      <div className="modal-foot">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            setBusy(false);
          }}
        >
          {busy ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); 
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);

        const { data: json } = await fetchProducts();
const list = Array.isArray(json)
  ? json
  : json.products ?? json.data?.products ?? json.data ?? [];            
 console.log(
  "RAW PRODUCTS IMAGES:",
  list.map((p) => ({
    id: p._id,
    name: p.name,
    images: p.images,
  }))
);
    if (!cancelled) {
      setProducts(list.map((product) => normalizeProduct(product)));
    }
      } catch (err) {
        if (!cancelled)
          setError(err.response?.data?.message ?? err.message ?? "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const errMsg = (err) => err.response?.data?.message ?? err.message ?? "Something went wrong";

  async function handleAdd(values) {
    const payload = {
      name: values.name.trim(),
      category: values.category.trim(),
      price: values.price,
      stock: values.stock,
      description: values.description?.trim() ?? "",
      ...(values.oldPrice !== "" && { oldPrice: values.oldPrice }),
      ...(values.image?.trim() && { imageUrl: values.image.trim() }),
    };

    try {
      const { data } = await addProduct(payload);
      const saved = data?.data ?? data?.product ?? data ?? {};
      setProducts((prev) => [
        {
          ...normalizeProduct({ ...payload, ...saved }),
          id: saved._id ?? saved.id ?? `local-${Date.now()}`,
        },
        ...prev,
      ]);
      toast.success(`${payload.name} added`);
      setModal(null);
    } catch (err) {
      toast.error(errMsg(err));
    }
  }

  async function handleDelete() {
    const target = modal.product;
    try {
      await deleteProduct(target.id);
      setProducts((prev) => prev.filter((p) => p.id !== target.id));
      toast.success(`${target.name} deleted`);
      setModal(null);
    } catch (err) {
      toast.error(errMsg(err));
    }
  }

  const visible = useMemo(
    () => products.filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  const Navigate = useNavigate();

  return (
    <div className="shop bg-page color-ink">
      <div className="toolbar">
        <div className="search bg-surface border border-sidebar-line color-muted">
          <Icon d={SEARCH} size={20} />
          <input
            type="text"
            placeholder="Search products..."
            className="color-muted"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="btn-add" onClick={() => Navigate("/product/add")}>
          <Icon d={PLUS} size={18} /> Add Product
        </button>
      </div>

      <div className="shop-layout">
        <main className="results">
          {loading && <p className="state">Loading products...</p>}
          {error && <p className="state error">Failed to load products: {error}</p>}
          {!loading && !error && visible.length === 0 && (
            <p className="state">No products match your filters.</p>
          )}

          <div className="grid">
            {visible.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onView={(product) => setModal({ type: "view", product })}
                onEdit={(product) => navigate(``, { state: { product } })}
                onQuickEdit={(product) => setModal({ type: "quick", product })}
                onDelete={(product) => setModal({ type: "delete", product })}
              />
            ))}
          </div>
        </main>
      </div>

      {modal?.type === "add" && (
        <AddProductModal onClose={() => setModal(null)} onSubmit={handleAdd} />
      )}
      {modal?.type === "quick" && (
        <QuickEditModal
          product={modal.product}
          onClose={() => setModal(null)}
          onSaved={(changes) =>
            setProducts((prev) =>
              prev.map((p) => (p.id === modal.product.id ? { ...p, ...changes } : p))
            )
          }
        />
      )}
      {modal?.type === "view" && (
        <ViewModal product={modal.product} onClose={() => setModal(null)} />
      )}
      {modal?.type === "delete" && (
        <DeleteModal
          product={modal.product}
          onClose={() => setModal(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
