import React from 'react';
import { formatMonthLabel, getUniqueValues } from '../utils/dataHelpers';
import { EXCLUDED_FILTER_COLUMNS } from '../utils/constants';

const FilterSection = ({
  columns,
  filters,
  monthFilter,
  monthOptions,
  data,
  onFilterChange,
  onMonthChange
}) => {
  return (
    <div className="filters-section">
      <h3>Filters</h3>
      <div className="filters">
        <div className="filter-group">
          <label>MONTH</label>
          <select value={monthFilter} onChange={(e) => onMonthChange(e.target.value)}>
            {monthOptions.map(option => (
              <option key={option} value={option}>
                {formatMonthLabel(option)}
              </option>
            ))}
          </select>
        </div>
        {columns
          .filter(col => !EXCLUDED_FILTER_COLUMNS.includes(col))
          .map(column => (
            <div key={column} className="filter-group">
              <label>{column.replace(/_/g, ' ').toUpperCase()}</label>
              <select
                value={filters[column] || 'All'}
                onChange={(e) => onFilterChange(column, e.target.value)}
              >
                {getUniqueValues(data, column).map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>
          ))}
      </div>
    </div>
  );
};

export default FilterSection;