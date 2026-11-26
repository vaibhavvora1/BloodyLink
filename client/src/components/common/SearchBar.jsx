import React, { useEffect, useRef, useState } from 'react';

const SEARCH_MAX_LENGTH = 50;

export default function SearchBar({
  value = '',
  onSearch,
  placeholder = 'Search',
  bloodGroups = [],
  bloodGroup = '',
  urgencyOptions = [],
  urgency = '',
  onFilterChange
}) {
  const [input, setInput] = useState(value);
  const onSearchRef = useRef(onSearch);

  useEffect(() => setInput(value), [value]);
  useEffect(() => { onSearchRef.current = onSearch; }, [onSearch]);
  useEffect(() => {
    const timer = setTimeout(() => onSearchRef.current(input.trim().slice(0, SEARCH_MAX_LENGTH)), 300);
    return () => clearTimeout(timer);
  }, [input]);

  const clear = () => {
    setInput('');
    onSearchRef.current('');
  };
  const chip = (label, selected, onClick) => (
    <button
      type="button"
      className={`search-filter-chip ${selected ? 'active' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
      key={label}
    >
      {label}
    </button>
  );

  return (
    <div className="search-bar">
      <div className="input-group" role="search">
        <span className="input-group-text bg-white"><i className="bi bi-search" aria-hidden="true" /></span>
        <input
          type="search"
          className="form-control"
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={SEARCH_MAX_LENGTH}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        {input && <button type="button" className="btn btn-outline-secondary" onClick={clear} aria-label="Clear search"><i className="bi bi-x-lg" aria-hidden="true" /></button>}
      </div>
      {(bloodGroups.length > 0 || urgencyOptions.length > 0) && (
        <div className="search-filter-groups">
          {bloodGroups.length > 0 && <div className="search-filter-row" aria-label="Filter by blood group">
            {chip('All blood groups', !bloodGroup, () => onFilterChange('bloodGroup', ''))}
            {bloodGroups.map((group) => chip(group, bloodGroup === group, () => onFilterChange('bloodGroup', bloodGroup === group ? '' : group)))}
          </div>}
          {urgencyOptions.length > 0 && <div className="search-filter-row" aria-label="Filter by urgency">
            {chip('All urgency', !urgency, () => onFilterChange('urgency', ''))}
            {urgencyOptions.map((option) => chip(option, urgency === option, () => onFilterChange('urgency', urgency === option ? '' : option)))}
          </div>}
        </div>
      )}
    </div>
  );
}
