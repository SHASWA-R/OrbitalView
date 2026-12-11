import React from "react";

const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination) {
    return null;
  }

  const currentPage = Number(pagination.currentPage ?? 0);
  const totalPages = Number(pagination.totalPages ?? 0);

  if (totalPages <= 1) {
    return null;
  }

  const safeCurrentPage = Math.min(
    Math.max(currentPage, 0),
    totalPages - 1
  );

  const canGoPrevious = safeCurrentPage > 0;
  const canGoNext = safeCurrentPage < totalPages - 1;

  const handlePrevious = () => {
    if (
      canGoPrevious &&
      typeof onPageChange === "function"
    ) {
      onPageChange(safeCurrentPage - 1);
    }
  };

  const handleNext = () => {
    if (
      canGoNext &&
      typeof onPageChange === "function"
    ) {
      onPageChange(safeCurrentPage + 1);
    }
  };

  return (
    <nav
      className="pagination"
      aria-label="Project pagination"
      data-testid="pagination"
    >
      <button
        type="button"
        className="pagination-button"
        disabled={!canGoPrevious}
        onClick={handlePrevious}
        aria-label="Previous page"
      >
        <span aria-hidden="true">←</span>
        <span>Previous</span>
      </button>

      <span
        className="pagination-status"
        aria-live="polite"
      >
        <span className="pagination-label">Page</span>{" "}
        <strong>{safeCurrentPage + 1}</strong>{" "}
        <span>of</span>{" "}
        <strong>{totalPages}</strong>
      </span>

      <button
        type="button"
        className="pagination-button"
        disabled={!canGoNext}
        onClick={handleNext}
        aria-label="Next page"
      >
        <span>Next</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
};

export default Pagination;