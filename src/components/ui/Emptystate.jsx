import { SearchIcon } from "./icons/icons";

export default function EmptyState({ query }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-700 text-slate-400">
        <SearchIcon className="h-6 w-6" />
      </div>
      <p className="font-semibold text-white">No users found</p>
      <p className="mt-1 text-sm text-slate-400">
        {query ? `Nothing matched “${query}”.` : "Try changing the filter."}
      </p>
    </div>
  );
}