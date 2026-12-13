import { Controller, useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";
import ProductFormField from "./ProductFormField";
import ProductImageUpload from "./ProductImageUpload";
import ProductTags from "./ProductTags";
import { productValidation } from "../../utils/productValidation";
import { PRODUCT_CATEGORIES } from "../../utils/productConstants";

const defaultValues = {
  name: "",
  shortDescription: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  sku: "",
  category: "",
  subcategory: "",
  brand: "",
  tags: [],
  images: [],
  featured: false,
  isActive: true,
};

function ProductCheckbox({ name, label, register }) {
  return (
    <label className="inline-flex w-fit cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4 dark:border-slate-700 dark:bg-[#0b1120]">
      <input
        type="checkbox"
        {...register(name)}
        className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-blue-300"
      />

      <span className="text-base font-medium text-slate-900 dark:text-slate-200">
        {label}
      </span>
    </label>
  );
}

function ProductForm({
  onSubmit,
  onCancel,
  isLoading = false,
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues,
    mode: "onBlur",
  });

  const isBusy = isLoading || isSubmitting;

  const handleFormSubmit = async (values) => {
    const product = {
      name: values.name.trim(),
      shortDescription: values.shortDescription.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
      category: values.category,
      tags: values.tags,
      images: values.images,
      featured: values.featured,
      isActive: values.isActive,
    };

    if (values.discountPrice !== "") {
      product.discountPrice = Number(values.discountPrice);
    }

    ["sku", "subcategory", "brand"].forEach((key) => {
      const value = values[key].trim();

      if (value) {
        product[key] = value;
      }
    });

    const result = await onSubmit(product);

    if (result?.success) {
      reset(defaultValues);
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
      className="w-full"
    >
      <fieldset
        disabled={isBusy}
        className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:gap-8"
      >
        <div className="min-w-0">
          <Controller
            name="images"
            control={control}
            rules={productValidation.images}
            render={({ field, fieldState }) => (
              <ProductImageUpload
                images={field.value}
                onChange={field.onChange}
                error={fieldState.error}
                disabled={isBusy}
              />
            )}
          />
        </div>

        <section className="flex min-w-0 flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/10 sm:p-6 dark:border-slate-800 dark:bg-[#151b2b] dark:shadow-none">
          <ProductFormField
            label="Product Name"
            name="name"
            register={register}
            rules={productValidation.name}
            error={errors.name}
            placeholder="iPhone 16 Pro"
            required
          />

          <ProductFormField
            label="Short Description"
            name="shortDescription"
            register={register}
            rules={productValidation.shortDescription}
            error={errors.shortDescription}
            placeholder="Minimum 10 characters"
            required
          />

          <ProductFormField
            label="Description"
            name="description"
            register={register}
            rules={productValidation.description}
            error={errors.description}
            placeholder="Minimum 20 characters"
            multiline
            rows={5}
            required
          />

          <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
            <ProductFormField
              label="Price"
              name="price"
              type="number"
              register={register}
              rules={productValidation.price}
              error={errors.price}
              min="0"
              step="0.01"
              required
            />

            <ProductFormField
              label="Discount Price"
              name="discountPrice"
              type="number"
              register={register}
              rules={productValidation.discountPrice}
              error={errors.discountPrice}
              min="0"
              step="0.01"
            />

            <ProductFormField
              label="Stock"
              name="stock"
              type="number"
              register={register}
              rules={productValidation.stock}
              error={errors.stock}
              min="0"
              step="1"
              required
            />

            <ProductFormField
              label="SKU"
              name="sku"
              register={register}
            />

            <ProductFormField
              label="Category"
              name="category"
              register={register}
              rules={productValidation.category}
              error={errors.category}
              options={PRODUCT_CATEGORIES}
              placeholder="Select category"
              required
            />

            <ProductFormField
              label="Subcategory"
              name="subcategory"
              register={register}
            />
          </div>

          <ProductFormField
            label="Brand"
            name="brand"
            register={register}
          />

          <Controller
            name="tags"
            control={control}
            render={({ field }) => (
              <ProductTags
                tags={field.value}
                onChange={field.onChange}
                disabled={isBusy}
              />
            )}
          />

          <div className="flex flex-wrap items-center gap-4">
            <ProductCheckbox
              name="featured"
              label="Featured"
              register={register}
            />

            <ProductCheckbox
              name="isActive"
              label="Active"
              register={register}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:flex-wrap sm:justify-start dark:border-slate-700">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                if (onCancel) {
                  onCancel();
                } else {
                  reset(defaultValues);
                }
              }}
              className="inline-flex items-center justify-center rounded-xl bg-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#06b6d4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/15 transition-colors hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Creating Product...
                </>
              ) : (
                "Create Product"
              )}
            </button>
          </div>
        </section>
      </fieldset>
    </form>
  );
}

export default ProductForm;