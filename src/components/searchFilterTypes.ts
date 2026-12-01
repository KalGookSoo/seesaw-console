export type SearchFilterValues = { field: string; keyword: string; from: string; to: string; sort: string }
export const defaultSearchFilters: SearchFilterValues = { field: 'all', keyword: '', from: '', to: '', sort: 'recent' }
