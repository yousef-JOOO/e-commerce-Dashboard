
import { useState, useEffect, useMemo } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Package,
  Search,
  X,
  ShoppingBag,
  CalendarDays,
  UserRound,
  MapPin,
  CreditCard,
  Truck,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import api from "../APIS/axios";

const fetchOrdersAdmin = (params) =>
  api.get("/orders/admin", { params });

const updateOrderStatus = (id, status, adminNote) =>
  api.patch(`/orders/admin/${id}/status`, { status, adminNote });

const statusMeta = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  confirmed: {
    label: "Confirmed",
    color: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  processing: {
    label: "Processing",
    color: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  shipped: {
    label: "Shipped",
    color: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Delivered",
    color: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
  returned: {
    label: "Returned",
    color: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

const paymentMeta = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
  refunded: "bg-slate-100 text-slate-600 ring-slate-200",
};

const methodLabels = {
  cash: "Cash",
  stripe: "Stripe",
  paypal: "PayPal",
  paymob: "Paymob",
};

const shortId = (id) =>
  `#${String(id).slice(-8).toUpperCase()}`;

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const money = (value) =>
  "$" +
  Number(value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const customerName = (order) =>
  order.shippingAddress?.fullName ||
  order.user?.username ||
  order.user?.name ||
  "Customer";

const customerEmail = (order) =>
  order.user?.email ||
  order.shippingAddress?.phone ||
  "";

const initial = (name) =>
  name ? name.trim().charAt(0).toUpperCase() : "?";

function StatusBadge({ status }) {
  const meta = statusMeta[status] || {
    label: status || "Unknown",
    color: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${meta.color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function PaymentBadge({ status }) {
  const label =
    status?.charAt(0).toUpperCase() + status?.slice(1);

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
        paymentMeta[status] ||
        "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {label || "Unknown"}
    </span>
  );
}

function FilterSelect({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="h-11 w-full appearance-none rounded-xl border border-line bg-surface pl-4 pr-10 text-sm text-ink outline-none transition hover:border-indigo-400 focus:border-indigo-500"
      >
        {children}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink">
            {value}
          </h3>

          <p className="mt-2 text-xs text-muted">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [method, setMethod] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  // Fetch current page
  useEffect(() => {
    let alive = true;

    const loadOrders = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetchOrdersAdmin({
          page: currentPage,
          limit: pageSize,
        });

        if (!alive) return;

        const payload = res?.data?.data ?? res?.data ?? {};
        const list = payload.orders || [];

        setOrders(list);
        setTotalOrders(payload.total ?? list.length);
        setTotalPages(
          payload.totalPages ??
            Math.max(
              1,
              Math.ceil(
                (payload.total ?? list.length) / pageSize
              )
            )
        );
      } catch (err) {
        if (!alive) return;

        setOrders([]);
        setTotalOrders(0);
        setTotalPages(1);
        setError(
          err?.response?.data?.message ||
            "Unable to load orders. Please try again."
        );
      } finally {
        if (alive) setLoading(false);
      }
    };

    loadOrders();

    return () => {
      alive = false;
    };
  }, [currentPage, pageSize]);

  // Search and filters
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (status !== "all" && order.status !== status)
        return false;

      if (
        payment !== "all" &&
        order.paymentStatus !== payment
      )
        return false;

      if (
        method !== "all" &&
        order.paymentMethod !== method
      )
        return false;

      if (!term) return true;

      const haystack = [
        order._id,
        customerName(order),
        customerEmail(order),
        order.shippingAddress?.city,
        order.shippingAddress?.phone,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [orders, search, status, payment, method]);

  // Statistics for the current page
  const stats = useMemo(() => {
    return {
      pending: orders.filter(
        (order) => order.status === "pending"
      ).length,

      processing: orders.filter(
        (order) => order.status === "processing"
      ).length,

      delivered: orders.filter(
        (order) => order.status === "delivered"
      ).length,
    };
  }, [orders]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    const pages = new Set([
      1,
      totalPages,
      currentPage,
      currentPage - 1,
      currentPage + 1,
    ]);

    return [...pages]
      .filter(
        (page) => page >= 1 && page <= totalPages
      )
      .sort((a, b) => a - b);
  }, [currentPage, totalPages]);

  const startOrder =
    totalOrders === 0
      ? 0
      : (currentPage - 1) * pageSize + 1;

  const endOrder = Math.min(
    currentPage * pageSize,
    totalOrders
  );

  const changeFilter = (setter, value) => {
    setter(value);
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setPayment("all");
    setMethod("all");
    setCurrentPage(1);
  };

  const hasFilters =
    search ||
    status !== "all" ||
    payment !== "all" ||
    method !== "all";

  const openOrder = (order) => {
    setSelected(order);
    setDraftStatus(order.status);
    setAdminNote(order.adminNote || "");
  };

  const saveChanges = async () => {
    if (!selected || saving) return;

    const orderId = selected._id;
    const previousStatus = selected.status;
    const previousNote = selected.adminNote || "";

    setSaving(true);

    try {
      await updateOrderStatus(
        orderId,
        draftStatus,
        adminNote
      );

      setOrders((list) =>
        list.map((item) =>
          item._id === orderId
            ? {
                ...item,
                status: draftStatus,
                adminNote,
              }
            : item
        )
      );

      setSelected(null);
      setToast("Order updated successfully");

      window.setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setToast(
        err?.response?.data?.message ||
          "Failed to update order"
      );

      window.setTimeout(() => setToast(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const items = selected?.items || [];

  const subtotal =
    selected?.subtotal ??
    items.reduce(
      (sum, item) =>
        sum + Number(item.price || 0) * (item.quantity || 1),
      0
    );

  const shippingFee = selected?.shippingFee ?? 0;
  const tax = selected?.tax ?? 0;
  const discount = selected?.discount ?? 0;

  const total =
    selected?.totalPrice ??
    subtotal + shippingFee + tax - discount;

  return (
    <div className="orders-page min-h-screen bg-page text-ink">
      {/* Toast */}
      {toast && (
        <div className="fixed left-1/2 top-5 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-medium text-ink shadow-xl">
          <CheckCircle2
            size={18}
            className="text-emerald-500"
          />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              <ShoppingBag size={15} />
              Order Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-ink">
              Orders
            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage customer orders and track their progress.
            </p>
          </div>

          <button
            onClick={() => {
              setCurrentPage(1);
              setPageSize((size) => size);
            }}
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-indigo-400 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={totalOrders.toLocaleString()}
            icon={ShoppingBag}
            description="All orders in the system"
          />

          <StatCard
            title="Pending"
            value={stats.pending}
            icon={Clock3}
            description="Pending on this page"
          />

          <StatCard
            title="Processing"
            value={stats.processing}
            icon={Truck}
            description="Processing on this page"
          />

          <StatCard
            title="Delivered"
            value={stats.delivered}
            icon={CheckCircle2}
            description="Delivered on this page"
          />
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                size={18}
                className="text-indigo-600"
              />
              <h2 className="font-semibold text-ink">
                Filters & Search
              </h2>
            </div>

            {hasFilters && (
              <button
                onClick={resetFilters}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

            {/* Search */}
            <div className="relative">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                value={search}
                onChange={(event) =>
                  changeFilter(setSearch, event.target.value)
                }
                placeholder="Search ID, customer..."
                className="h-11 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-indigo-500"
              />
            </div>

            {/* Status */}
            <FilterSelect
              value={status}
              onChange={(event) =>
                changeFilter(setStatus, event.target.value)
              }
            >
              <option value="all">All statuses</option>
              {Object.entries(statusMeta).map(
                ([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                )
              )}
            </FilterSelect>

            {/* Payment */}
            <FilterSelect
              value={payment}
              onChange={(event) =>
                changeFilter(setPayment, event.target.value)
              }
            >
              <option value="all">All payments</option>
              {Object.keys(paymentMeta).map((value) => (
                <option key={value} value={value}>
                  {value.charAt(0).toUpperCase() +
                    value.slice(1)}
                </option>
              ))}
            </FilterSelect>

            {/* Method */}
            <FilterSelect
              value={method}
              onChange={(event) =>
                changeFilter(setMethod, event.target.value)
              }
            >
              <option value="all">All methods</option>
              {Object.entries(methodLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </FilterSelect>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">

          <div className="flex flex-col gap-3 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-ink">
                All Orders
              </h2>

              <p className="mt-1 text-xs text-muted">
                {visible.length} matching orders on this page
              </p>
            </div>

            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              {totalOrders.toLocaleString()} Total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-line bg-page/60">
                  {[
                    "Order",
                    "Customer",
                    "Date",
                    "Status",
                    "Payment",
                    "Total",
                  ].map((heading, index) => (
                    <th
                      key={heading}
                      className={`px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-muted ${
                        index === 5
                          ? "text-right"
                          : "text-left"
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
                    <td
                      colSpan={6}
                      className="px-6 py-16 text-center"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <RefreshCw
                          size={24}
                          className="animate-spin text-indigo-600"
                        />
                        <p className="text-sm text-muted">
                          Loading orders...
                        </p>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-16 text-center"
                    >
                      <AlertCircle
                        size={30}
                        className="mx-auto mb-3 text-rose-500"
                      />
                      <p className="font-medium text-ink">
                        {error}
                      </p>

                      <button
                        onClick={() =>
                          setCurrentPage((page) => page)
                        }
                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  visible.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-16 text-center"
                      >
                        <Package
                          size={34}
                          className="mx-auto mb-3 text-muted"
                        />

                        <p className="font-semibold text-ink">
                          No orders found
                        </p>

                        <p className="mt-1 text-sm text-muted">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  )}

                {!loading &&
                  !error &&
                  visible.map((order) => (
                    <tr
                      key={order._id}
                      onClick={() => openOrder(order)}
                      className="cursor-pointer border-b border-line transition last:border-0 hover:bg-page/70"
                    >
                      <td className="px-6 py-5">
                        <span className="font-mono text-xs font-semibold text-indigo-600">
                          {shortId(order._id)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">
                            {initial(customerName(order))}
                          </span>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {customerName(order)}
                            </p>

                            <p className="mt-1 max-w-[180px] truncate text-xs text-muted">
                              {customerEmail(order)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-muted">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex flex-col items-start gap-1.5">
                          <PaymentBadge
                            status={order.paymentStatus}
                          />

                          <span className="text-[11px] text-muted">
                            {methodLabels[order.paymentMethod] ||
                              "-"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-right font-bold text-ink">
                        {money(order.totalPrice)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && !error && totalOrders > 0 && (
            <div className="flex flex-col gap-5 border-t border-line bg-surface px-5 py-5 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <p className="text-sm font-medium text-ink">
                  Showing{" "}
                  <span className="font-bold">
                    {startOrder}
                  </span>
                  {" - "}
                  <span className="font-bold">
                    {endOrder}
                  </span>
                  {" of "}
                  <span className="font-bold">
                    {totalOrders}
                  </span>{" "}
                  orders
                </p>

                <p className="mt-1 text-xs text-muted">
                  Page {currentPage} of {totalPages}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.max(1, page - 1)
                    )
                  }
                  disabled={currentPage === 1}
                  className="flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-medium text-muted transition hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                {pageNumbers.map((page, index) => {
                  const previous = pageNumbers[index - 1];

                  return (
                    <div
                      key={page}
                      className="flex items-center gap-2"
                    >
                      {previous && page - previous > 1 && (
                        <span className="px-1 text-muted">
                          ...
                        </span>
                      )}

                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "border border-line bg-surface text-muted hover:border-indigo-400 hover:text-indigo-600"
                        }`}
                      >
                        {page}
                      </button>
                    </div>
                  );
                })}

                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-medium text-muted transition hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="flex items-center justify-center gap-3">
                <span className="whitespace-nowrap text-xs text-muted">
                  Rows per page
                </span>

                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-10 rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink outline-none hover:border-indigo-400"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Order Details Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={() => !saving && setSelected(null)}
          />

          <aside className="relative flex h-full w-full max-w-[460px] flex-col overflow-y-auto bg-surface shadow-2xl">

            {/* Drawer Header */}
            <div className="flex items-start justify-between border-b border-line px-6 py-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
                  Order Details
                </p>

                <h2 className="mt-2 font-mono text-lg font-bold text-ink">
                  {shortId(selected._id)}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Placed on {formatDate(selected.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                disabled={saving}
                className="rounded-xl p-2 text-muted transition hover:bg-page hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <StatusBadge status={selected.status} />
              <PaymentBadge status={selected.paymentStatus} />
            </div>

            {/* Customer Information */}
            <div className="border-b border-line px-6 py-6">
              <h3 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <UserRound size={16} />
                Customer Information
              </h3>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted">
                    Customer
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {customerName(selected)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Contact
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {customerEmail(selected) || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Phone
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {selected.shippingAddress?.phone || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted">
                    Shipping Address
                  </p>

                  <p className="mt-1 flex items-start gap-2 text-sm text-ink">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0 text-indigo-500"
                    />

                    <span>
                      {selected.shippingAddress?.city || "-"}
                      {selected.shippingAddress?.address
                        ? `, ${selected.shippingAddress.address}`
                        : ""}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="border-b border-line px-6 py-6">
              <h3 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <Package size={16} />
                Order Items ({items.length})
              </h3>

              {items.length === 0 ? (
                <p className="text-sm text-muted">
                  No items available.
                </p>
              ) : (
                <ul className="space-y-4">
                  {items.map((item, index) => (
                    <li
                      key={`${item.name}-${index}`}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-page text-muted">
                        <Package size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.name || "Product"}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          Quantity: {item.quantity || 1}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-ink">
                        {money(
                          Number(item.price || 0) *
                            (item.quantity || 1)
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Summary */}
            <div className="border-b border-line px-6 py-6">
              <h3 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <CreditCard size={16} />
                Payment Summary
              </h3>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium text-ink">
                    {money(subtotal)}
                  </dd>
                </div>

                <div className="flex justify-between">
                  <dt className="text-muted">Shipping</dt>
                  <dd className="font-medium text-ink">
                    {money(shippingFee)}
                  </dd>
                </div>

                <div className="flex justify-between">
                  <dt className="text-muted">Tax</dt>
                  <dd className="font-medium text-ink">
                    {money(tax)}
                  </dd>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Discount</dt>
                    <dd className="font-medium text-emerald-600">
                      -{money(discount)}
                    </dd>
                  </div>
                )}

                <div className="flex justify-between border-t border-line pt-4 text-base font-bold">
                  <dt className="text-ink">Total</dt>
                  <dd className="text-indigo-600">
                    {money(total)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-xl bg-page p-4">
                <p className="text-xs text-muted">
                  Payment Method
                </p>

                <p className="mt-1 text-sm font-semibold text-ink">
                  {methodLabels[selected.paymentMethod] || "-"}
                </p>
              </div>
            </div>

            {/* Update Status */}
            <div className="mt-auto px-6 py-6">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-muted">
                Update Order
              </h3>

              <label className="mb-2 block text-xs font-medium text-ink">
                Order Status
              </label>

              <FilterSelect
                value={draftStatus}
                onChange={(event) =>
                  setDraftStatus(event.target.value)
                }
              >
                {Object.entries(statusMeta).map(
                  ([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  )
                )}
              </FilterSelect>

              <label className="mb-2 mt-4 block text-xs font-medium text-ink">
                Admin Note
              </label>

              <textarea
                value={adminNote}
                onChange={(event) =>
                  setAdminNote(event.target.value)
                }
                rows={3}
                placeholder="Write an internal note..."
                className="w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-indigo-500"
              />

              <button
                onClick={saveChanges}
                disabled={saving || draftStatus === selected.status && adminNote === (selected.adminNote || "")}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Saving changes...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default OrdersPage;
