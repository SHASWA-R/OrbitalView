import React from "react";

const CapacityBar = ({ used = 0, total = 100 }) => {
  const safeUsed = Number(used) || 0;
  const safeTotal = Number(total) || 100;

  const percentage =
    safeTotal > 0
      ? Math.min(Math.max((safeUsed / safeTotal) * 100, 0), 100)
      : 0;

  const roundedPercentage = Math.round(percentage);

  const status =
    percentage >= 90
      ? "critical"
      : percentage >= 70
        ? "warning"
        : "healthy";

  const statusLabel =
    status === "critical"
      ? "Critical capacity"
      : status === "warning"
        ? "High capacity"
        : "Healthy capacity";

  return (
    <div
      className={`capacity-bar capacity-bar-${status}`}
      data-testid="capacity-bar"
      aria-label={`${roundedPercentage}% capacity used`}
    >
      <div className="bar-wrapper">
        <div
          className="bar-fill"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={roundedPercentage}
          aria-label={statusLabel}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      <div className="capacity-info">
        <span className="capacity-value">
          {safeUsed}% of {safeTotal}%
        </span>

        <span className={`capacity-status ${status}`}>
          {statusLabel}
        </span>
      </div>
    </div>
  );
};

export default CapacityBar;