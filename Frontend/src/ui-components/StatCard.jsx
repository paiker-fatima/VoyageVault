import Card from "./Card";

const StatCard = ({ label, value, sub }) => (
  <Card className="p-5 flex flex-col gap-1">
    <span className="text-xs font-medium text-orange-300 uppercase tracking-widest">
      {label}
    </span>
    <span className="text-3xl font-semibold text-stone-700">{value}</span>
    {sub && <span className="text-xs text-stone-400">{sub}</span>}
  </Card>
);

export default StatCard;