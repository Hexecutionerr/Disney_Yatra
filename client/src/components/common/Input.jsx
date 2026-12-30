const Input = ({
  label,
  id,
  error,
  className = "",
  as = "input",
  rows = 4,
  ...props
}) => {
  const baseClass = `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
    error
      ? "border-coral focus:border-coral focus:ring-coral/20"
      : "border-sand-border focus:border-ocean focus:ring-ocean/15"
  } ${className}`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ocean">
          {label}
        </label>
      )}
      {as === "textarea" ? (
        <textarea id={id} rows={rows} className={baseClass} {...props} />
      ) : (
        <input id={id} className={baseClass} {...props} />
      )}
      {error && <p className="text-xs font-medium text-coral">{error}</p>}
    </div>
  );
};

export default Input;
