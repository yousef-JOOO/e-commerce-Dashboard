import { useEffect, useState } from "react";
import { PackageOpen, ShoppingCart } from "lucide-react";
import { getActiveCarts } from "../APIS/cart.api";

const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export default function CartsPage() {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getActiveCarts()
      .then((result) => {
        if (!active) return;

        if (Array.isArray(result.carts)) {
          setCarts(result.carts);
        } else if (Array.isArray(result.items)) {
          setCarts(
            result.items.length
              ? [
                  {
                    _id: "current-cart",
                    items: result.items,
                    subtotal: result.subtotal ?? result.total ?? 0,
                    itemCount: result.itemCount,
                  },
                ]
              : [],
          );
        } else {
          setCarts([]);
        }
      })
      .catch(() => {
        if (active) setError("Failed to load carts from the API.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-labelledby="carts-title" className="rounded-2xl p-7">
      <header className="rounded-[30px] border border-line bg-surface px-8 py-7 text-ink shadow-[0_16px_30px_rgba(15,23,42,0.12)]">
        <p className="text-[15px] font-medium uppercase tracking-[0.32em] text-cyan-400">
          Carts
        </p>
        <h2 id="carts-title" className="mt-3 text-3xl font-bold">
          Cart overview
        </h2>
        <p className="mt-2 text-[15px] text-muted">
          All active carts returned from the API are rendered here with their latest item details.
        </p>
      </header>

      

      <div className="mt-7 max-w-3xl rounded-[30px] border border-dashed border-slate-300 bg-page/50 px-8 py-8 text-muted">
        {loading ? (
          <div className="flex items-center gap-3" aria-label="Loading carts">
            <span className="size-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            <span>Loading carts...</span>
          </div>
        ) : carts.length === 0 ? (
          <p>No carts returned from the API.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {carts.map((cart) => (
              <article
                key={cart._id}
                className="rounded-2xl border border-line bg-surface p-5 text-ink shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-lg bg-cyan-50 text-cyan-600">
                      <ShoppingCart className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink">
                        {cart.user?.username || "Unknown customer"}
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        {cart.user?.email || "No email"}
                      </p>
                    </div>
                  </div>
                  <strong className="text-lg text-ink">
                    {currencyFormat.format(cart.subtotal ?? 0)}
                  </strong>
                </div>

                <div className="mt-5 grid gap-2">
                  {cart.items?.length ? (
                    cart.items.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center gap-3 rounded-lg bg-page px-3 py-2"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            className="size-10 rounded-md object-cover"
                          />
                        ) : (
                          <div className="grid size-10 place-items-center rounded-md bg-surface text-muted">
                            <PackageOpen className="size-4" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.name || "Unnamed product"}
                          </p>
                          <p className="text-xs text-muted">
                            Qty {item.quantity ?? 0}
                          </p>
                        </div>
                        <span className="text-sm text-ink">
                          {currencyFormat.format(item.price ?? 0)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted">No items in this cart.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
