function ProductFormField({
  label,
  name,
  register,
  rules,
  error,
  type = "text",
  placeholder,
  required = false,
  multiline = false,
  rows = 4,
  options,
  ...props
}) {
  const fieldClasses = `w-full min-w-0 rounded-2xl border bg-slate-100 px-5 py-4 text-base text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 dark:bg-[#0b1120] dark:text-slate-100 dark:placeholder:text-slate-400 ${
    error
      ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
      : "border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:focus:border-cyan-500"
  }`;

  const fieldProps = {
    autoComplete: "off",
    ...props,
    ...register(name, rules),
    id: name,
    className: fieldClasses,
    "aria-invalid": Boolean(error),
    "aria-required": required,
    "aria-describedby": error ? `${name}-error` : undefined,
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={name}
        className="text-sm font-bold text-slate-700 sm:text-base dark:text-slate-200"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {options ? (
        <select
          {...fieldProps}
          className={`${fieldClasses} cursor-pointer`}
        >
          <option value="">
            {placeholder || "Select an option"}
          </option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          {...fieldProps}
          className={`${fieldClasses} min-h-36 resize-y`}
          rows={rows}
          placeholder={placeholder}
        />
      ) : (
        <input
          {...fieldProps}
          type={type}
          placeholder={placeholder}
        />
      )}

      {error && (
        <p
          id={`${name}-error`}
          role="alert"
          className="text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error.message}
        </p>
      )}
    </div>
  );
}

export default ProductFormField;