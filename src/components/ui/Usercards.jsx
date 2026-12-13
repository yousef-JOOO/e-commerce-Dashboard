import Avatar from "./Avatar";
import { RoleBadge, StatusBadge } from "./Badges";
import EmptyState from "./Emptystate";
import RowActions from "./Rowactions";
import { SkeletonCard } from "./Userskeletons";

export default function UserCards({ users, loading, query, actions }) {
  return (
    <div className="mt-5 space-y-3 md:hidden">
      {loading ? (
        Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
      ) : users.length === 0 ? (
        <EmptyState query={query} />
      ) : (
        users.map((u) => (
          <div
            key={u.id}
            className="rounded-xl border border-slate-600 bg-slate-900 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={u.username} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{u.username}</p>
                  <p className="truncate text-xs text-slate-400">{u.email}</p>
                </div>
              </div>
              <StatusBadge active={u.active} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-300">
              <RoleBadge role={u.role} />
              <span className="truncate">{u.department}</span>
              <span className="col-span-2 text-xs text-slate-400">
                Last login: {u.lastLogin}
              </span>
            </div>
            <div className="mt-3 border-t border-slate-700 pt-3">
              <RowActions user={u} {...actions} />
            </div>
          </div>
        ))
      )}
    </div>
  );
}