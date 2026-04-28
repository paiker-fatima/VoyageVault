const SectionHeader = ({ title, action }) => (
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-lg font-semibold text-stone-700">{title}</h2>
    {action}
  </div>
);
export default SectionHeader;