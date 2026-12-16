import { ChevronIcon, FilterIcon, SearchIcon } from "./icons/icons";
import { ROLES } from "../../redux-toolkit/Reducers/usersSlice";

export default function UsersToolbar({
  query,
  roleFilter,
  onQueryChange,
  onRoleChange,
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search users..."
          className="w-full rounded-lg border border-slate-600 bg-slate-800 py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
        />
      </div>
      <div className="relative sm:w-48">
        <FilterIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
        <select
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-slate-600 bg-slate-800 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-100 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
        >
          <option>All Roles</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <ChevronIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}