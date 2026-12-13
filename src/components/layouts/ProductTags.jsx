import { useState } from "react";
import { Plus, X } from "lucide-react";

function ProductTags({
  tags = [],
  onChange,
  disabled = false,
}) {
  const [tagInput, setTagInput] = useState("");

  const addTag = () => {
    if (disabled) return;

    const tag = tagInput.trim();

    if (!tag) return;

    const exists = tags.some(
      (item) => item.toLowerCase() === tag.toLowerCase(),
    );

    if (exists) {
      setTagInput("");
      return;
    }

    onChange([...tags, tag]);
    setTagInput("");
  };

  const removeTag = (index) => {
    if (disabled) return;

    onChange(tags.filter((_, tagIndex) => tagIndex !== index));
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0d1321]">
      <label
        htmlFor="product-tag"
        className="text-sm font-bold text-slate-700 sm:text-base dark:text-slate-200"
      >
        Tags
      </label>

      <div className="flex items-stretch gap-3">
        <input
          id="product-tag"
          type="text"
          value={tagInput}
          onChange={(event) => setTagInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a tag and press +"
          disabled={disabled}
          className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-100"
        />

        <button
          type="button"
          onClick={addTag}
          disabled={disabled || !tagInput.trim()}
          aria-label="Add tag"
          className="flex w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-700 text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-600 dark:hover:bg-slate-500"
        >
          <Plus size={22} />
        </button>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={tag}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-700 dark:text-cyan-400"
            >
              <span className="min-w-0 break-all">
                {tag}
              </span>

              <button
                type="button"
                disabled={disabled}
                onClick={() => removeTag(index)}
                aria-label={`Remove ${tag} tag`}
                className="shrink-0 rounded-full p-0.5 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}

      <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        Add one or more tags to organize the product.
      </p>
    </div>
  );
}

export default ProductTags;