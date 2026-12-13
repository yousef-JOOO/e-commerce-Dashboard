import { CheckCircleIcon, EditIcon, TrashIcon, XCircleIcon } from "../ui/icons/icons";

export default function RowActions({ user, onEdit, onToggle, onDelete }) {
  const base = "rounded-md p-1.5 transition hover:bg-slate-700";

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onEdit(user)}
        title="Edit"
        className={`${base} text-indigo-400`}
      >
        <EditIcon className="h-4 w-4" />
      </button>
      <button
        onClick={() => onToggle(user._id)}
        title={user.active ? "Deactivate" : "Activate"}
        className={`${base} text-indigo-300`}
      >
        {user.active ? (
          <XCircleIcon className="h-4 w-4" />
        ) : (
          <CheckCircleIcon className="h-4 w-4" />
        )}
      </button>
      <button
        onClick={() => onDelete(user._id)}
        title="Delete"
        className={`${base} text-red-400`}
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}