import { useState,useEffect,useMemo } from "react";
import {
   ChevronDown, Package, Search, X,
} from 'lucide-react'
import api from "../APIS/axios"
const fetchOrdersAdmin = (params) => api.get("/orders/admin", { params });
const updateOrderStatus = (id, status, adminNote) =>
  api.patch(`/orders/admin/${id}/status`, { status, adminNote });

const statusMeta = {
  pending: { label: "Pending", dot: "bg-amber-400", text: "text-amber-600" },
  confirmed: { label: "Confirmed", dot: "bg-sky-500", text: "text-sky-600" },
  processing: { label: "Processing", dot: "bg-indigo-500", text: "text-indigo-600" },
  shipped: { label: "Shipped", dot: "bg-violet-500", text: "text-violet-600" },
  delivered: { label: "Delivered", dot: "bg-emerald-500", text: "text-emerald-600" },
  cancelled: { label: "Cancelled", dot: "bg-rose-500", text: "text-rose-600" },
  returned: { label: "Returned", dot: "bg-slate-400", text: "text-slate-500" },
};

const paymentMeta = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  failed: { label: "Failed", className: "bg-rose-50 text-rose-700 ring-rose-200" },
  refunded: { label: "Refunded", className: "bg-slate-100 text-slate-600 ring-slate-200" },
};

const methodLabels = { cash: "Cash", stripe: "Stripe", paypal: "PayPal", paymob: "Paymob" };
const demoOrders = [];
const shortId = (id) => `#${String(id).slice(-8).toUpperCase()}`;

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const initial = (name) => (name ? name.trim().charAt(0).toUpperCase() : "?");
const customerName = (order) => order.shippingAddress?.fullName || "Customer";
const customerEmail = (order) =>
  (order.user && typeof order.user === "object" && order.user.email) || order.shippingAddress?.phone || "";

function StatusDot({ status }) {
  const meta = statusMeta[status] || { label: status, dot: "bg-slate-400", text: "text-slate-500" };
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${meta.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function PaymentTag({ status }) {
  const meta = paymentMeta[status] || { label: status, className: "bg-slate-100 text-slate-600 ring-slate-200" };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${meta.className}`}>
      {meta.label}
    </span>
  );
}

function FilterSelect({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="h-11 w-full appearance-none rounded-lg border border-line bg-surface pl-4 pr-10 text-sm text-muted outline-none transition hover:border-ink"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute left-auto right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

function OrdersPage() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [method, setMethod] = useState("all");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchOrdersAdmin({ page: 1, limit: 100 })
      .then((res) => {
        if (!alive) return;
        const payload = res?.data?.data ?? res?.data ?? {};
        setOrders(payload.orders || []);
        setDemo(false);
      })
      .catch((err) => {
        if (!alive) return;
        setOrders(demoOrders);
        setDemo(true);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (payment !== "all" && order.paymentStatus !== payment) return false;
      if (method !== "all" && order.paymentMethod !== method) return false;
      if (!term) return true;
      const haystack = [order._id, customerName(order), customerEmail(order), order.shippingAddress?.city]
      .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [orders, search, status, payment, method]);

  const openOrder = (order) => {
    setSelected(order);
    setDraftStatus(order.status);
    setAdminNote(order.adminNote || "");
  };

  const saveChanges = async () => {
    if (!selected) return;
    const previous = orders;
    setSaving(true);
    setOrders((list) =>
      list.map((item) =>
        item._id === selected._id ? { ...item, status: draftStatus, adminNote } : item,
      ),
    );
    setSelected((current) => (current ? { ...current, status: draftStatus, adminNote } : current));
    try {
      if (!demo) await updateOrderStatus(selected._id, draftStatus, adminNote);
      setToast(`Status updated to "${draftStatus}"`);
      window.setTimeout(() => setToast(""), 3000);
      setSelected(null);
    } catch {
      setOrders(previous);
    } finally {
      setSaving(false);
    }
  };

  const items = selected?.items || [];
  const subtotal = selected?.subtotal ?? items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const shippingFee = selected?.shippingFee ?? 0;
  const tax = selected?.tax ?? 0;
  const discount = selected?.discount ?? 0;
  const total = selected?.totalPrice ?? subtotal + shippingFee + tax - discount;

  return (
    <div className="orders-page min-h-screen bg-page text-slate-900">
      {toast && (
        <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-emerald-200 bg-surface px-4 py-2.5 text-sm text-muted shadow-lg">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[11px] text-white">
            ✓
          </span>
          {toast}
        </div>
      )}
     
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex items-end justify-between">
          <div>
          </div>
          <div className="rounded-xl border border-line bg-surface px-5 py-2 text-right flex gap-4">
            <p className="text-lg font-bold text-ink">{visible.length}</p>
            <p className="text-[15px] text-muted  mt-1">total orders</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted " />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, customer..."
              className="h-11 w-full rounded-lg border border-line bg-surface pl-11 pr-4 text-sm text-muted outline-none transition hover:border-slate-300"
            />
          </div>
          <div className="w-44">
            <FilterSelect value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All statuses</option>
              {Object.entries(statusMeta).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </FilterSelect>
          </div>
          <div className="w-44">
            <FilterSelect value={payment} onChange={(event) => setPayment(event.target.value)}>
              <option value="all">All payments</option>
              {Object.entries(paymentMeta).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </FilterSelect>
          </div>
          <div className="w-44">
            <FilterSelect value={method} onChange={(event) => setMethod(event.target.value)}>
              <option value="all">All methods</option>
              {Object.entries(methodLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Order", "Customer", "Date", "Status", "Payment", "Total"].map((heading, index) => (
                  <th
                    key={heading}
                    className={`px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400 ${
                      index === 5 ? "text-right" : "text-left"
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center text-sm text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              )}

              {!loading && visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center text-sm text-slate-400">
                    No orders match these filters.
                  </td>
                </tr>
              )}

              {!loading &&
                visible.map((order) => (
                  <tr
                    key={order._id}
                    onClick={() => openOrder(order)}
                    className="cursor-pointer border-b border-slate-100 transition last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-6 py-5 font-mono text-xs text-slate-500">{shortId(order._id)}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
                          {initial(customerName(order))}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{customerName(order)}</p>
                          <p className="text-xs text-blue-400">{customerEmail(order)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-slate-500">{formatDate(order.createdAt)}</td>
                    <td className="px-6 py-5">
                      <StatusDot status={order.status} />
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {paymentMeta[order.paymentStatus]?.label || order.paymentStatus}
                      </p>
                      <p className="text-[11px] text-slate-400">{methodLabels[order.paymentMethod] || "-"}</p>
                    </td>
                    <td className="px-6 py-5 text-right font-semibold text-slate-900">{money(order.totalPrice)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </main>

      {selected && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/20" onClick={() => setSelected(null)} />
          <aside className="relative flex h-full w-full max-w-[420px] flex-col overflow-y-auto bg-surface shadow-2xl">
            <div className="flex items-start justify-between border-b border-line px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-400">ORDER DETAIL</p>
                <p className="mt-1 font-mono text-sm text-slate-900">{shortId(selected._id)}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-line px-6 py-4">
              <StatusDot status={selected.status} />
              <PaymentTag status={selected.paymentStatus} />
              <span className="ml-auto text-xs text-slate-400">
                {methodLabels[selected.paymentMethod] || "-"}
              </span>
            </div>

            <div className="px-6 py-5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-400">INFO</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Placed</dt>
                  <dd className="text-slate-900">{formatDate(selected.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Customer</dt>
                  <dd className="text-slate-900">{customerName(selected)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Contact</dt>
                  <dd className="text-slate-900">{customerEmail(selected)}</dd>
                  </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">Ship to</dt>
                  <dd className="text-right text-slate-900">
                    {selected.shippingAddress?.city || "-"}
                    {selected.shippingAddress?.address ? `, ${selected.shippingAddress.address}` : ""}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-line px-6 py-5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-400">ITEMS</p>
              <ul className="mt-4 space-y-4">
                {items.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                      <Package className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-400">
                        x {item.quantity || 1} · {money(item.price)}
                      </p>
                    </div>
                    <p className="text-sm text-slate-900">{money(item.price * (item.quantity || 1))}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-line px-6 py-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">Subtotal</dt>
                  <dd className="text-muted">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Shipping</dt>
                  <dd className="text-muted">{money(shippingFee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Tax</dt>
                  <dd className="text-muted">{money(tax)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Discount</dt>
                    <dd className="text-emerald-600">-{money(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                  <dt className="text-slate-900">Total</dt>
                  <dd className="text-slate-900">{money(total)}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-auto border-t border-line px-6 py-5">
              <label className="text-[11px] font-semibold tracking-[0.2em] text-slate-400">UPDATE STATUS</label>
              <div className="mt-3">
                <FilterSelect value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)}>
                  {Object.entries(statusMeta).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </FilterSelect>
              </div>
              <textarea
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                rows={2}
                placeholder="Admin note (optional)..."
                className="mt-3 w-full resize-none rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted outline-none transition hover:border-ink "
              />
              <button onClick={saveChanges}
                disabled={saving}
                className="mt-3 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
 
export default OrdersPage;