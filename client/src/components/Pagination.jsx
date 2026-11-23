import React from 'react';
import usePagination, { DOTS } from '../hooks/usePagination';
import '../styles/pagination.css';

export default function Pagination({
  currentPage = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20],
  className = ''
}) {
  const { paginationRange, totalPages, isFirstPage, isLastPage } = usePagination({
    currentPage,
    totalItems,
    pageSize
  });

  if (totalItems <= 0) return null;

  const startItem = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={`bl-pagination-container ${className}`}
    >
      <div className="bl-pagination-summary">
        Showing <span className="fw-semibold">{startItem}</span> to{' '}
        <span className="fw-semibold">{endItem}</span> of{' '}
        <span className="fw-semibold">{totalItems}</span> records
      </div>

      <ul className="bl-pagination-controls" aria-label="Pagination Controls">
        <li>
          <button
            type="button"
            className="bl-page-btn"
            disabled={isFirstPage}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Go to previous page"
          >
            <i className="bi bi-chevron-left me-1" aria-hidden="true" />
            <span>Prev</span>
          </button>
        </li>

        {paginationRange.map((pageNumber, idx) => {
          if (pageNumber === DOTS) {
            return (
              <li key={`dots-${idx}`} className="bl-page-dots" aria-hidden="true">
                &#8230;
              </li>
            );
          }

          const isCurrent = pageNumber === currentPage;
          return (
            <li key={pageNumber}>
              <button
                type="button"
                className={`bl-page-btn ${isCurrent ? 'active' : ''}`}
                onClick={() => onPageChange(pageNumber)}
                aria-label={`Go to page ${pageNumber}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {pageNumber}
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            className="bl-page-btn"
            disabled={isLastPage}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Go to next page"
          >
            <span>Next</span>
            <i className="bi bi-chevron-right ms-1" aria-hidden="true" />
          </button>
        </li>
      </ul>

      {onPageSizeChange && pageSizeOptions && pageSizeOptions.length > 0 && (
        <div className="bl-pagination-size-select">
          <label htmlFor="bl-page-size-selector">Per page:</label>
          <select
            id="bl-page-size-selector"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Select number of records per page"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )}
    </nav>
  );
}
