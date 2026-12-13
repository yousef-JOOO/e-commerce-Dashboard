import { ChevronIcon } from "./icons/icons";
import Avatar from "./Avatar";
import { RoleBadge, StatusBadge } from "./Badges";
import EmptyState from "./Emptystate";
import RowActions from "./Rowactions";
import { SkeletonRow } from "./Userskeletons";

const HEADERS = ["Email", "Role", "Status", "Actions"];
const cell = "border border-slate-600 px-4 py-3";

export default function UsersTable({
  users,
  loading,
  query,
  sortAsc,
  onToggleSort,
  actions,
  onToggleVerification
}) {
  return (
    <div className="mt-5 hidden overflow-hidden rounded-xl border border-slate-600 md:block">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-800 text-slate-200">
          <tr>
            <th className={`${cell} font-semibold`}>
              <button
                onClick={onToggleSort}
                className="flex items-center gap-1 hover:text-white"
              >
                Name
                <ChevronIcon
                  className={`h-3.5 w-3.5 transition ${sortAsc ? "rotate-180" : ""}`}
                />
              </button>
            </th>
            {HEADERS.map((h) => (
              <th key={h} className={`${cell} font-semibold`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
          ) : users.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-0">
                <EmptyState query={query} />
              </td>
            </tr>
          ) : (
            users.map((u, i) => (
              <tr
                key={u._id}
                className={i % 2 === 0 ? "bg-slate-900" : "bg-slate-800/80"}
              >
                <td className={cell}>
                  <div className="flex items-center gap-3">
                    <Avatar name={u.username} />
                    <span className="font-semibold text-white">{u.username}</span>
                  </div>
                </td>
                <td className={`${cell} text-slate-200`}>{u.email}</td>
                <td className={cell}>
                  <RoleBadge role={u.role} />
                </td>
                <td className={cell}>
                  <button onClick={()=>onToggleVerification(u)}>
                    <StatusBadge isVerified={u.isVerified} />
                  </button>
                </td>
                <td className={cell}>
                  <RowActions user={u} {...actions} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}