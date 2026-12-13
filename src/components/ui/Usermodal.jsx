import { useState } from "react";
import { ROLES } from "../../redux-toolkit/Reducers/usersSlice";

const field =
  "w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30";

export default function UserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user?.role ?? ROLES[0],
    department: user?.department ?? "",
  });

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-t-2xl bg-slate-800 p-6 sm:rounded-2xl"
      >
        <h2 className="text-lg font-semibold text-white">
          {user ? "Edit User" : "Add User"}
        </h2>
        <input required placeholder="Full name" value={form.name} onChange={set("name")} className={field} />
        <input required type="email" placeholder="Email" value={form.email} onChange={set("email")} className={field} />
        <select value={form.role} onChange={set("role")} className={field}>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <input required placeholder="Department" value={form.department} onChange={set("department")} className={field} />
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}