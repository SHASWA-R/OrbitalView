import React from "react";

const EmptyState = ({
  message = "No items found.",
  ctaText,
  onCtaClick,
  title = "Nothing here yet",
  icon = "🗂️",
}) => {
  const hasAction = Boolean(ctaText && typeof onCtaClick === "function");

  return (
    <div
      className="empty-state"
      data-testid="empty-state"
      role="status"
    >
      <div
        className="empty-state-icon"
        aria-hidden="true"
      >
        {icon}
      </div>

      <div className="empty-state-content">
        <h3>{title}</h3>

        <p>{message}</p>

        {hasAction && (
          <button
            type="button"
            className="empty-state-action"
            onClick={onCtaClick}
          >
            {ctaText}
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;