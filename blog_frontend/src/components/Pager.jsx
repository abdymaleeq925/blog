import { IoArrowBackCircle, IoArrowForwardCircle } from 'react-icons/io5';

/**
 * Previous / next pagination with real buttons (keyboard and screen reader friendly).
 */
const Pager = ({ currentPage, totalPages, onChange, iconSize = 45 }) => {
  if (totalPages <= 1) return null;

  const buttonStyle = (disabled) => ({
    background: 'none',
    border: 'none',
    padding: 0,
    color: 'inherit',
    display: 'flex',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    fontSize: `${iconSize}px`,
  });

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        aria-label="Previous page"
        disabled={isFirst}
        onClick={() => onChange(currentPage - 1)}
        style={buttonStyle(isFirst)}
      >
        <IoArrowBackCircle aria-hidden="true" />
      </button>
      <span aria-live="polite">
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={isLast}
        onClick={() => onChange(currentPage + 1)}
        style={buttonStyle(isLast)}
      >
        <IoArrowForwardCircle aria-hidden="true" />
      </button>
    </nav>
  );
};

export default Pager;
