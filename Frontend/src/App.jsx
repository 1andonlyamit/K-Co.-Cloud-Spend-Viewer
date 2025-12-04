import React, { useState, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import './App.css';

const buildInitialFilters = (cols) =>
  cols.reduce((acc, col) => {
    acc[col] = 'All';
    return acc;
  }, {});

const getMonthValue = (dateStr) => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const formatMonthLabel = (value) => {
  if (!value || value === 'All') return 'All';
  const parsed = new Date(`${value}-01`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('en-US', { month: 'short', year: 'numeric' });
};

const SAMPLE_API_URL = import.meta.env.VITE_SPEND_API_URL || 'http://localhost:4000/api/spend';

function App() {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [filters, setFilters] = useState({});
  const [monthFilter, setMonthFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [loading, setLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [apiError, setApiError] = useState('');

  // Load initial demo data from backend API
  useEffect(() => {
    const loadSampleData = async () => {
      try {
        setLoading(true);
        const response = await fetch(SAMPLE_API_URL);
        if (!response.ok) throw new Error('Failed to fetch sample data');
        const payload = await response.json();

        if (!Array.isArray(payload) || payload.length === 0) {
          setData([]);
          setColumns([]);
          setFilters({});
          setApiError('No sample data available from backend.');
          setIsDemoMode(false);
          return;
        }

        const normalized = payload.map((row, index) => ({
          ...row,
          id: row.id ?? `sample-${index}`,
          cost_usd: parseFloat(row.cost_usd) || 0,
        }));

        const cols = Object.keys(normalized[0]);
        setData(normalized);
        setColumns(cols);
        setFilters(buildInitialFilters(cols));
        setMonthFilter('All');
        setIsDemoMode(true);
        setApiError('');
      } catch (err) {
        console.error(err);
        setApiError('Unable to load sample data. Please import a CSV.');
        setData([]);
        setColumns([]);
        setFilters({});
        setIsDemoMode(false);
      } finally {
        setLoading(false);
      }
    };

    loadSampleData();
  }, []);

  // Handle CSV file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          // Get columns from CSV headers
          const cols = Object.keys(results.data[0]);
          setColumns(cols);

          // Process data - convert cost_usd to number
          const processedData = results.data.map((row, index) => ({
            ...row,
            id: index,
            cost_usd: parseFloat(row.cost_usd) || 0
          }));

          setData(processedData);
          setFilters(buildInitialFilters(cols));
          setMonthFilter('All');
          setIsDemoMode(false);
        }
        setLoading(false);
      },
      error: () => {
        setLoading(false);
        alert('Error parsing CSV file');
      }
    });
  };

  // Get unique values for each column (for filter dropdowns)
  const getUniqueValues = (column) => {
    const values = [...new Set(data.map(row => row[column]))].filter(Boolean);
    return ['All', ...values];
  };

  // Filter data based on selected filters
  const monthOptions = useMemo(() => {
    const months = new Set();
    data.forEach(row => {
      const monthValue = getMonthValue(row.date);
      if (monthValue) months.add(monthValue);
    });
    const sorted = Array.from(months).sort();
    return ['All', ...sorted];
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(row => {
      if (monthFilter !== 'All') {
        const rowMonth = getMonthValue(row.date);
        if (rowMonth !== monthFilter) return false;
      }

      return Object.keys(filters).every(key => {
        if (filters[key] === 'All') return true;
        return row[key] === filters[key];
      });
    });
  }, [data, filters, monthFilter]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;

    const sorted = [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      // Handle numeric sorting for cost_usd
      if (sortConfig.key === 'cost_usd') {
        return sortConfig.direction === 'asc'
          ? parseFloat(aVal) - parseFloat(bVal)
          : parseFloat(bVal) - parseFloat(aVal);
      }

      // String sorting
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredData, sortConfig]);

  // Handle sort
  const handleSort = (column) => {
    setSortConfig(prev => ({
      key: column,
      direction: prev.key === column && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Calculate summary
  const summary = useMemo(() => {
    const totalSpend = filteredData.reduce((sum, row) => sum + (parseFloat(row.cost_usd) || 0), 0);

    // Group by cloud provider or account_id
    const byProvider = {};
    const providerKey = columns.includes('cloud_provider') ? 'cloud_provider' :
      columns.includes('account_id') ? 'account_id' :
        columns.includes('service') ? 'service' : null;

    if (providerKey) {
      filteredData.forEach(row => {
        const key = row[providerKey] || 'Unknown';
        byProvider[key] = (byProvider[key] || 0) + (parseFloat(row.cost_usd) || 0);
      });
    }

    return { totalSpend, byProvider, providerKey };
  }, [filteredData, columns]);

  const chartData = useMemo(
    () =>
      Object.entries(summary.byProvider).map(([label, value]) => ({
        label,
        value,
      })),
    [summary.byProvider],
  );

  const maxChartValue = useMemo(
    () => (chartData.length ? Math.max(...chartData.map((d) => d.value)) : 0),
    [chartData],
  );

  return (
    <div className="App">
      <header>
        <h1>K&Co. Cloud Spend Viewer</h1>
      </header>

      <div className="container">
        {/* File Upload */}
        <div className="upload-section">
          <div className="upload-text">
            <h3>CSV Import</h3>
            <p>{isDemoMode ? 'Showing sample cloud spend data.' : `${data.length} records loaded.`}</p>
          </div>
          <label htmlFor="csv-upload" className="upload-btn">
            Import CSV File
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {loading && <div className="loading">Loading data...</div>}

        {data.length > 0 && (
          <>
            {/* Filters */}
            <div className="filters-section">
              <h3>Filters</h3>
              <div className="filters">
                <div className="filter-group">
                  <label>MONTH</label>
                  <select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
                    {monthOptions.map(option => (
                      <option key={option} value={option}>
                        {formatMonthLabel(option)}
                      </option>
                    ))}
                  </select>
                </div>
                {columns.filter(col => col !== 'cost_usd' && col !== 'date' && col !== 'id').map(column => (
                  <div key={column} className="filter-group">
                    <label>{column.replace(/_/g, ' ').toUpperCase()}</label>
                    <select
                      value={filters[column] || 'All'}
                      onChange={(e) => setFilters(prev => ({ ...prev, [column]: e.target.value }))}
                    >
                      {getUniqueValues(column).map(value => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="summary-section">
              <h3>Summary</h3>
              {isDemoMode && <p className="demo-note">Sample data shown. Import a CSV to see your own spend.</p>}
              <div className="summary-cards">
                <div className="summary-card">
                  <div className="summary-label">Total Spend</div>
                  <div className="summary-value">${summary.totalSpend.toFixed(2)}</div>
                </div>
                {Object.entries(summary.byProvider).map(([provider, cost]) => (
                  <div key={provider} className="summary-card">
                    <div className="summary-label">{provider}</div>
                    <div className="summary-value">${cost.toFixed(2)}</div>
                  </div>
                ))}
              </div>

              {chartData.length > 0 && (
                <div className="summary-chart">
                  <h4 className="summary-chart-title">
                    Spend by {summary.providerKey ? summary.providerKey.replace(/_/g, ' ') : 'group'}
                  </h4>
                  <div className="summary-chart-rows">
                    {chartData.map((item) => {
                      const width =
                        maxChartValue > 0 ? `${Math.max((item.value / maxChartValue) * 100, 5)}%` : '0%';
                      return (
                        <div key={item.label} className="summary-chart-row">
                          <div className="summary-chart-label">{item.label}</div>
                          <div className="summary-chart-bar">
                            <div
                              className="summary-chart-bar-fill"
                              style={{ width }}
                              title={`$${item.value.toFixed(2)}`}
                            />
                          </div>
                          <div className="summary-chart-value">
                            ${item.value.toFixed(0)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Data Table */}
            <div className="table-section">
              <h3>Data ({sortedData.length} records)</h3>
              {sortedData.length === 0 ? (
                <div className="empty-state">No data found for this filter.</div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        {columns.filter(col => col !== 'id').map(column => (
                          <th key={column} onClick={() => handleSort(column)}>
                            {column.replace(/_/g, ' ').toUpperCase()}
                            {sortConfig.key === column && (
                              <span>{sortConfig.direction === 'asc' ? ' ↑' : ' ↓'}</span>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedData.map((row) => (
                        <tr key={row.id}>
                          {columns.filter(col => col !== 'id').map(column => (
                            <td key={column}>
                              {column === 'cost_usd'
                                ? `$${parseFloat(row[column] || 0).toFixed(2)}`
                                : row[column]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {!loading && data.length === 0 && (
          <div className="empty-state">
            <p>{apiError || 'No data loaded. Please import a CSV file to begin.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;