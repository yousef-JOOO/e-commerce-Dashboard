import { ArrowLeft, Package, CircleAlert, CircleCheck, X } from "lucide-react";
import ProductForm from "../../components/layouts/ProductForm";
import useAddProduct from "../../hooks/useAddProduct";

function AddProduct({ onBack }) {
  const { submitProduct, isLoading, error, isSuccess, resetStatus } =
    useAddProduct();

  const handleAddProduct = async (product) => {
    const payload = new FormData();

    Object.entries(product).forEach(([key, value]) => {
      if (key === "images") {
        value.forEach((image) => {
          payload.append("images", image);
        });
      } else if (key === "tags") {
        value.forEach((tag) => {
          payload.append("tags[]", tag);
        });
      } else {
        payload.append(key, String(value));
      }
    });

    return submitProduct(payload);
  };

  return (
    <main className="min-h-screen w-full min-w-0 bg-[#f1f5f9] p-4 sm:p-6 lg:p-8 dark:bg-[#0b101e]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 lg:gap-8">
        <header className="relative isolate overflow-hidden rounded-3xl border border-slate-700/60 bg-[#111625] p-5 text-white sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-80 w-80 rounded-full bg-violet-500/15 blur-[100px]"
          />

          <button
            type="button"
            onClick={onBack}
            disabled={!onBack || isLoading}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={18} />
            Back to products
          </button>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 sm:h-16 sm:w-14">
                  <Package size={26} />
                </div>

                <div className="min-w-0">
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-cyan-300">
                    Create Product
                  </p>

                  <h1 className="max-w-xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                    Launch a polished product entry
                  </h1>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Add products with validation, image previews, multi-upload
                support, and smooth UX.
              </p>
            </div>

            <div className="w-full shrink-0 rounded-3xl border border-white/10 bg-white/5 p-4 lg:w-[28%]">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-cyan-300">
                Ready
              </p>

              <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                Create, validate, and save with one click.
              </p>
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-700 dark:text-red-400"
          >
            <CircleAlert size={22} className="mt-0.5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="font-bold">Unable to create product</p>

              <p className="mt-1 break-words text-sm">{error}</p>
            </div>

            <button
              type="button"
              onClick={resetStatus}
              aria-label="Dismiss error"
              className="shrink-0 rounded-lg p-1 transition-colors hover:bg-red-500/20"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {isSuccess && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-400"
          >
            <CircleCheck size={22} className="mt-0.5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="font-bold">Product created successfully</p>

              <p className="mt-1 text-sm">
                Your new product has been added successfully.
              </p>
            </div>

            <button
              type="button"
              onClick={resetStatus}
              aria-label="Dismiss success message"
              className="shrink-0 rounded-lg p-1 transition-colors hover:bg-emerald-500/20"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <ProductForm
          onSubmit={handleAddProduct}
          onCancel={onBack}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}

export default AddProduct;
