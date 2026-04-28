import { useState } from "react";
import Btn from "../ui-components/Btn";
import InputField from "../ui-components/InputField";

function PostFilters({
  q = "",
  sort = "newest",
  fromDate = "",
  toDate = "",
  onFilterChange,
}) {
  const [search, setSearch] = useState(q);
  const [selectedSort, setSelectedSort] = useState(sort);
  const [from, setFrom] = useState(fromDate);
  const [to, setTo] = useState(toDate);

  const handleSubmit = (event) => {
    event.preventDefault();
    onFilterChange({
      q: search,
      sort: selectedSort,
      fromDate: from,
      toDate: to,
    });
  };

  const handleClear = () => {
    setSearch("");
    setSelectedSort("newest");
    setFrom("");
    setTo("");
    onFilterChange({ q: "", sort: "newest", fromDate: "", toDate: "" });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:space-y-0 sm:grid sm:grid-cols-[1.6fr_1fr] lg:grid-cols-[1fr_1.5fr_0.5fr] gap-4"
    >
      <div className="space-y-2">
        <InputField
          type="text"
          label="Search posts"
          placeholder="Search tags, cities, countries or phrases like hill stations in uttarakhand"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="grid lg:grid-cols-[0.5fr_1fr] gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">
            Sort by date
          </label>
          <select
            className="w-full rounded-xl border border-orange-100 bg-orange-50/40 px-3.5 py-2.5 text-sm text-stone-700 focus:outline-none focus:border-orange-300 focus:bg-white transition-all"
            value={selectedSort}
            onChange={(event) => setSelectedSort(event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <InputField
              label="From"
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <InputField
              label="To"
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex items-end justify-end gap-2">
        <Btn
          type="button"
          variant="ghost"
          onClick={handleClear}
          className="w-full sm:w-auto"
        >
          Clear
        </Btn>
        <Btn type="submit" className="w-full sm:w-auto">
          Apply
        </Btn>
      </div>
    </form>
  );
}

export default PostFilters;
