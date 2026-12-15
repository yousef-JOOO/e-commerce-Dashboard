
import { useState } from "react";
import { ROLES } from "../../redux-toolkit/Reducers/usersSlice";

const field =
  "w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30";

export default function UserModal({ user, onClose, onSave, saving = false }) {
  const [form, setForm] = useState({
    username: user?.username ?? user?.name ?? "",
    email: user?.email ?? "",
    role: user?.role ?? ROLES[0],
    password: "",
  });

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (saving) return;

    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={saving ? undefined : onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-t-2xl bg-slate-800 p-6 sm:rounded-2xl"
      >
        <h2 className="text-lg font-semibold text-white">
          {user ? "Edit User" : "Add User"}
        </h2>

        <input
          required
          placeholder="Username"
          value={form.username}
          onChange={set("username")}
          className={field}
        />

        <input
          required={!user}
          type="password"
          placeholder={user ? "New password (optional)" : "Password"}
          value={form.password}
          onChange={set("password")}
          className={field}
        />

        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={set("email")}
          className={field}
        />

        <select
          value={form.role}
          onChange={set("role")}
          className={field}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex min-w-20 items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
