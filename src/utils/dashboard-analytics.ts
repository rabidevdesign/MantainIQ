export interface PaginationMeta {
  page: number
  perPage: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface CacheMeta {
  generatedAt: string
  cacheKey: string
  ttlSeconds: number
}

export function normalizePagination(pageInput?: unknown, perPageInput?: unknown) {
  const page = Number.parseInt(String(pageInput ?? '1'), 10)
  const perPage = Number.parseInt(String(perPageInput ?? '10'), 10)
  const safePage = Number.isFinite(page) && page > 0 ? page : 1
  const safePerPage = Number.isFinite(perPage) && perPage > 0 ? Math.min(perPage, 100) : 10
  return { page: safePage, perPage: safePerPage }
}

export function buildPaginationMeta(page: number, perPage: number, total: number): PaginationMeta {
  const totalPages = total > 0 ? Math.ceil(total / perPage) : 1
  return {
    page,
    perPage,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  }
}

export function buildCacheMeta(key: string, ttlSeconds = 300): CacheMeta {
  return {
    generatedAt: new Date().toISOString(),
    cacheKey: key,
    ttlSeconds,
  }
}
