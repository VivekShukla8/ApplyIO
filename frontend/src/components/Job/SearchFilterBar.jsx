import React from "react";

const SearchFilterBar = ({
  search,
  setSearch,
  category,
  setCategory,
  location,
  setLocation,
  salaryMin,
  setSalaryMin,
  salaryMax,
  setSalaryMax,
  categories,
  locations,
  onClearAll,
  totalJobs,
}) => {
  return (
    <div className="search-filter-bar">
      {/* Search Input */}
      <div className="search-input-wrapper">
        <input
          type="text"
          placeholder="Search by title, company, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        {search && (
          <button
            className="search-clear-btn"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="filters-row">
        {/* Category Dropdown */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="filter-dropdown"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Location Dropdown */}
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="filter-dropdown"
        >
          <option value="">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>

        {/* Salary Range */}
        <input
          type="number"
          placeholder="Min Salary"
          value={salaryMin}
          onChange={(e) => setSalaryMin(e.target.value)}
          className="salary-input"
        />
        <input
          type="number"
          placeholder="Max Salary"
          value={salaryMax}
          onChange={(e) => setSalaryMax(e.target.value)}
          className="salary-input"
        />

        {/* Clear All */}
        <button className="clear-filters-btn" onClick={onClearAll}>
          Clear All
        </button>
      </div>

      {/* Results Count */}
      {totalJobs !== undefined && (
        <p className="results-count">
          Showing <strong>{totalJobs}</strong> job{totalJobs !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
};

export default SearchFilterBar;
