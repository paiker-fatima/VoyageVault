const Card = ({ children, className = "" }) => (
  <div
    className={`bg-white rounded-2xl border border-orange-100 shadow-sm ${className}`}
  >
    {children}
  </div>
);

export default Card;