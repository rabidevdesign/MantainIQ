interface PaginationControlsProps {
  page: number
  totalPages: number
  totalItems: number
  visibleItems: number
  onPrevious: () => void
  onNext: () => void
}

export function PaginationControls({ page, totalPages, totalItems, visibleItems, onPrevious, onNext }: PaginationControlsProps) {
  if (totalItems <= visibleItems) {
    return null
  }

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing {visibleItems} of {totalItems} records
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={page === 1}
          aria-label="Go to previous page"
          className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600 dark:text-slate-300">Page {page} of {totalPages}</span>
        <button
          type="button"
          onClick={onNext}
          disabled={page === totalPages}
          aria-label="Go to next page"
          className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Next
        </button>
      </div>
    </div>
  )
}
