const Pagination = ({ page, hasPrevious, hasNext, onPrevious, onNext }) => (
  <nav aria-label="Pagination" className="d-flex justify-content-center align-items-center gap-3 my-4">
    <button
      type="button"
      className="btn btn-outline-primary"
      onClick={onPrevious}
      disabled={!hasPrevious}
    >
      Previous
    </button>
    <span aria-live="polite">Page {page + 1}</span>
    <button
      type="button"
      className="btn btn-outline-primary"
      onClick={onNext}
      disabled={!hasNext}
    >
      Next
    </button>
  </nav>
);

export default Pagination;
