const bar = "animate-pulse rounded bg-slate-700";

export function SkeletonRow() {
  return (
    <tr className="bg-slate-900">
      <td className="border border-slate-600 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`${bar} h-9 w-9 rounded-full`} />
          <div className={`${bar} h-4 w-28`} />
        </div>
      </td>
      {[100, 50, 70, 35, 40, 50].map((w, i) => (
        <td key={i} className="border border-slate-600 px-4 py-3">
          <div className={`${bar} h-4`} style={{ width: `${w}px` }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-slate-600 bg-slate-900 p-4">
      <div className="flex items-center gap-3">
        <div className={`${bar} h-9 w-9 rounded-full`} />
        <div className="flex-1 space-y-2">
          <div className={`${bar} h-4 w-1/2`} />
          <div className={`${bar} h-3 w-2/3`} />
        </div>
      </div>
      <div className={`${bar} mt-4 h-3 w-3/4`} />
      <div className={`${bar} mt-2 h-3 w-1/3`} />
    </div>
  );
}