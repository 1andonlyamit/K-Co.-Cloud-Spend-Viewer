export const buildInitialFilters = (cols) =>
    cols.reduce((acc, col) => {
        acc[col] = 'All';
        return acc;
    }, {});

export const getMonthValue = (dateStr) => {
    if (!dateStr) return null;
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return null;
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};

export const formatMonthLabel = (value) => {
    if (!value || value === 'All') return 'All';
    const parsed = new Date(`${value}-01`);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleString('en-US', { month: 'short', year: 'numeric' });
};

export const getUniqueValues = (data, column) => {
    const values = [...new Set(data.map(row => row[column]))].filter(Boolean);
    return ['All', ...values];
};

export const getMonthOptions = (data) => {
    const months = new Set();
    data.forEach(row => {
        const monthValue = getMonthValue(row.date);
        if (monthValue) months.add(monthValue);
    });
    const sorted = Array.from(months).sort();
    return ['All', ...sorted];
};

export const filterData = (data, filters, monthFilter) => {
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
};

export const sortData = (data, sortConfig) => {
    if (!sortConfig.key) return data;

    const sorted = [...data].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (sortConfig.key === 'cost_usd') {
            return sortConfig.direction === 'asc'
                ? parseFloat(aVal) - parseFloat(bVal)
                : parseFloat(bVal) - parseFloat(aVal);
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return sorted;
};

export const calculateSummary = (filteredData, columns) => {
    const totalSpend = filteredData.reduce((sum, row) => sum + (parseFloat(row.cost_usd) || 0), 0);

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
};