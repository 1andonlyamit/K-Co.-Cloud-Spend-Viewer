import React from 'react';
import { EXCLUDED_TABLE_COLUMNS } from '../utils/constants';

const DataTable = ({ columns, sortedData, sortConfig, onSort }) => {
    const visibleColumns = columns.filter(col => !EXCLUDED_TABLE_COLUMNS.includes(col));

    return (
        <div className="table-section">
            <h3>Data ({sortedData.length} records)</h3>
            {sortedData.length === 0 ? (
                <div className="empty-state">No data found for this filter.</div>
            ) : (
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                {visibleColumns.map(column => (
                                    <th key={column} onClick={() => onSort(column)}>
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
                                    {visibleColumns.map(column => (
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
    );
};

export default DataTable;