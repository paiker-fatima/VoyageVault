const InputField = ({ label, ...props }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">
      {label}
    </label>
    <input
      {...props}
      className="px-3.5 py-2.5 rounded-xl border border-orange-100 bg-orange-50/40 text-stone-700 text-sm
        placeholder:text-stone-300 focus:outline-none focus:border-orange-300 focus:bg-white transition-all"
    />
  </div>
);

export default InputField;
