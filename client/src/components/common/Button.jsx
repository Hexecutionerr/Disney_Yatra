const VARIANT_CLASSES = {
  primary:
    "bg-ocean text-white hover:bg-ocean-light focus-visible:ring-ocean shadow-sm",
  accent:
    "bg-sunset text-white hover:bg-sunset-hover focus-visible:ring-sunset shadow-sm",
  outline:
    "border border-ocean/25 bg-white text-ocean hover:bg-sand-muted focus-visible:ring-ocean",
  ghost:
    "text-ocean hover:bg-ocean/5 focus-visible:ring-ocean",
  danger:
    "bg-coral text-white hover:bg-coral-hover focus-visible:ring-coral",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  disabled = false,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
