import type { ReactNode } from 'react'
import { Spinner } from './Display'

export type DataTableColumn<Row> = {
  key: string
  label: string
  render: (row: Row) => ReactNode
  sortable?: boolean
  align?: 'start' | 'end'
}
export type DataTableSort = { key: string; direction: 'ascending' | 'descending' }
type DataTableProps<Row> = {
  caption: string
  columns: readonly DataTableColumn<Row>[]
  rows: readonly Row[]
  getRowKey: (row: Row) => string
  sort?: DataTableSort
  onSortChange?: (sort: DataTableSort) => void
  loading?: boolean
  error?: string
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
}

export function DataTable<Row>({ caption, columns, rows, getRowKey, sort, onSortChange, loading = false, error, onRetry, emptyTitle = '표시할 항목이 없습니다.', emptyDescription }: DataTableProps<Row>) {
  return <div className="data-table-frame" aria-busy={loading}>
    <div className="data-table-scroll" role="region" aria-label={`${caption} 가로 스크롤`} tabIndex={0}>
      <table className="data-table"><caption>{caption}</caption><thead><tr>{columns.map((column) => <th key={column.key} scope="col" className={column.align === 'end' ? 'data-table-align-end' : undefined} aria-sort={sort?.key === column.key ? sort.direction : undefined}>{column.sortable && onSortChange ? <button type="button" className="data-table-sort" onClick={() => onSortChange({ key: column.key, direction: sort?.key === column.key && sort.direction === 'ascending' ? 'descending' : 'ascending' })}>{column.label}<span aria-hidden="true">{sort?.key === column.key ? sort.direction === 'ascending' ? '↑' : '↓' : '↕'}</span></button> : column.label}</th>)}</tr></thead>
        <tbody>{!loading && !error && rows.map((row) => <tr key={getRowKey(row)}>{columns.map((column) => <td key={column.key} className={column.align === 'end' ? 'data-table-align-end' : undefined}>{column.render(row)}</td>)}</tr>)}</tbody>
      </table>
    </div>
    {loading ? <div className="data-table-state" role="status"><Spinner label="불러오는 중" /><strong>목록을 불러오고 있습니다.</strong></div> : error ? <div className="data-table-state" role="alert"><strong>목록을 불러오지 못했습니다.</strong><p>{error}</p>{onRetry && <button type="button" className="button button--secondary button--small" onClick={onRetry}>다시 시도</button>}</div> : rows.length === 0 ? <div className="data-table-state"><strong>{emptyTitle}</strong>{emptyDescription && <p>{emptyDescription}</p>}</div> : null}
  </div>
}
