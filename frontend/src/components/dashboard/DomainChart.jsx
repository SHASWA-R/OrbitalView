import React from 'react';

const DomainChart = ({ data = [], title }) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      {data.map((item) => (
        <div key={item.label} className="bar-label">
          <span>{item.label}</span>
          <div className="bar-wrapper">
            <div className="bar-fill" style={{ width: `${(item.value / maxValue) * 100}%` }} />
          </div>
          <span className="bar-value">{item.value}</span>
        </div>
      ))}
    </div>
  );
};

export default DomainChart;