import useTranslation from "../../hooks/useTranslation";

const Pagination = ({ page, totalPages, total, limit = 10, onPageChange }) => {
  const { t } = useTranslation("common");
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  // page numbers: 1 ... 4 5 6 ... 20
  const getPages = () => {
    const pages = [];
    const start = Math.max(1, page - 1);
    const end = Math.min(totalPages, page + 1);

    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push("...l");
    }
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push("...r");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 p-3">
      <small className="text-muted">
        {t("paginationSummary", { from, to, total })}
      </small>

      {totalPages > 1 && (
        <nav>
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" aria-label={t("previousPage")} onClick={() => onPageChange(page - 1)}>
                <i className="bi bi-chevron-left"></i>
              </button>
            </li>

            {getPages().map((p) =>
              typeof p === "string" ? (
                <li key={p} className="page-item disabled">
                  <span className="page-link">...</span>
                </li>
              ) : (
                <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
                  <button className="page-link" onClick={() => onPageChange(p)}>
                    {p}
                  </button>
                </li>
              )
            )}

            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button className="page-link" aria-label={t("nextPage")} onClick={() => onPageChange(page + 1)}>
                <i className="bi bi-chevron-right"></i>
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}

export default Pagination;
