import React from 'react';
import ChartSection from './ChartSection';

const SummarySection = ({ summary, isDemoMode }) => {
  return (
    <div className="summary-section">
      <h3>Summary</h3>
      {isDemoMode && (
        <p className="demo-note">
          Sample data shown. Import a CSV to see your own spend.
        </p>
      )}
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

      <ChartSection summary={summary} />
    </div>
  );
};

export default SummarySection;