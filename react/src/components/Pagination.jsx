import { useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, setPage, total, pageSize }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (page > pages) setPage(pages)
  }, [page, pages, setPage])

  if (total === 0) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const start = Math.max(1, Math.min(page - 2, pages - 4))
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => start + index).filter((item) => item <= pages)

  return (
    <div className="pagination">
      <span className="pagination-info">
        {from}–{to} / jami <strong>{total}</strong>
      </span>
      <div className="pagination-controls">
        <button type="button" className="page-btn" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Oldingi sahifa">
          <ChevronLeft size={16} />
        </button>
        {numbers.map((number) => (
          <button
            type="button"
            key={number}
            className={`page-btn ${number === page ? 'page-active' : ''}`}
            onClick={() => setPage(number)}
          >
            {number}
          </button>
        ))}
        <button type="button" className="page-btn" disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Keyingi sahifa">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
