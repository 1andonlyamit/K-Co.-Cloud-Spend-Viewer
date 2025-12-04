import React, { useMemo } from 'react';

const ChartSection = ({ summary }) => {
    const chartData = useMemo(
        () =>
            Object.entries(summary.byProvider).map(([label, value]) => ({
                label,
                value,
            })),
        [summary.byProvider]
    );

    const maxChartValue = useMemo(
        () => (chartData.length ? Math.max(...chartData.map((d) => d.value)) : 0),
        [chartData]
    );

    if (chartData.length === 0) return null;

    return (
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
    );
};

export default ChartSection;