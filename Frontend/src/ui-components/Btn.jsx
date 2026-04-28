const Btn = ({ children, variant = "primary", className = "", ...props }) => {
  const base =
    "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all";
  const variants = {
    primary:
      "bg-orange-400 hover:bg-orange-500 text-white shadow-sm shadow-orange-100",
    ghost:
      "bg-orange-50 hover:bg-orange-100 text-orange-500 border border-orange-100",
    danger: "bg-red-50 hover:bg-red-100 text-red-400 border border-red-100",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
export default Btn;