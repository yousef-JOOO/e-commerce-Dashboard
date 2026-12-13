
import { CheckCircleIcon, ShieldIcon, XCircleIcon } from "./icons/icons";

export function RoleBadge({ role }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-200">
      <ShieldIcon className="h-3.5 w-3.5 text-slate-400" />
      {role}
    </span>
  );
}

export function StatusBadge({ isVerified }) {
  return isVerified ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
      <CheckCircleIcon className="h-3 w-3" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/40 bg-slate-500/10 px-2.5 py-1 text-xs font-medium text-slate-400">
      <XCircleIcon className="h-3 w-3" /> Not Verified
    </span>
  );
}
