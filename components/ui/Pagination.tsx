interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  // Guard: clamp before calling onPageChange to enforce [1, totalPages]
  function go(page: number) {
    const clamped = Math.max(1, Math.min(page, totalPages));
    if (clamped !== currentPage) onPageChange(clamped);
  }

  if (totalPages <= 1) return null;

  // Build page window: show up to 5 pages around current
  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <nav className="flex items-center justify-center gap-1 py-4" aria-label="Pagination">
      <button
        onClick={() => go(currentPage - 1)}
        disabled={currentPage <= 1}
        className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        ‹
      </button>

      {start > 1 && (
        <>
          <button onClick={() => go(1)} className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100">
            1
          </button>
          {start > 2 && <span className="px-1 text-gray-400">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => go(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          className={`rounded px-3 py-1.5 text-sm ${
            p === currentPage
              ? 'bg-blue-600 text-white font-semibold'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-1 text-gray-400">…</span>}
          <button onClick={() => go(totalPages)} className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100">
            {totalPages}
          </button>
        </>
      )}

      <button
        onClick={() => go(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}
