import React, { useState, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import './App.css';

// Components
import Header from './Components/Header';
import UploadSection from './Components/UploadSection';
import LoadingState from './Components/LoadingState';
import FilterSection from './Components/FilterSection';
import SummarySection from './Components/SummarySection';
import DataTable from './Components/DataTable';

// Utils
import {
  buildInitialFilters,
  getMonthOptions,
  filterData,
  sortData,
  calculateSummary,
} from './utils/dataHelpers';
import { SAMPLE_API_URL } from './utils/constants';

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
          const cols = Object.keys(results.data[0]);
          setColumns(cols);

          const processedData = results.data.map((row, index) => ({
            ...row,
            id: index,
            cost_usd: parseFloat(row.cost_usd) || 0,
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
      },
    });
  };

  // Computed values
  const monthOptions = useMemo(() => getMonthOptions(data), [data]);

  const filteredData = useMemo(
    () => filterData(data, filters, monthFilter),
    [data, filters, monthFilter]
  );

  const sortedData = useMemo(
    () => sortData(filteredData, sortConfig),
    [filteredData, sortConfig]
  );

  const summary = useMemo(
    () => calculateSummary(filteredData, columns),
    [filteredData, columns]
  );

  // Handlers
  const handleSort = (column) => {
    setSortConfig((prev) => ({
      key: column,
      direction: prev.key === column && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleFilterChange = (column, value) => {
    setFilters((prev) => ({ ...prev, [column]: value }));
  };

  const handleMonthChange = (value) => {
    setMonthFilter(value);
  };

  return (
    <div className="App">
      <Header />

      <div className="container">
        <UploadSection
          isDemoMode={isDemoMode}
          dataLength={data.length}
          onFileUpload={handleFileUpload}
        />

        {loading && <LoadingState />}

        {data.length > 0 && (
          <>
            <FilterSection
              columns={columns}
              filters={filters}
              monthFilter={monthFilter}
              monthOptions={monthOptions}
              data={data}
              onFilterChange={handleFilterChange}
              onMonthChange={handleMonthChange}
            />

            <SummarySection summary={summary} isDemoMode={isDemoMode} />

            <DataTable
              columns={columns}
              sortedData={sortedData}
              sortConfig={sortConfig}
              onSort={handleSort}
            />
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