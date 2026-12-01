import { useId, useState } from 'react'
import { Dropdown } from './Dropdown'
import { isoWeeks } from './dateTimeUtils'

type DateTimeType = 'date' | 'datetime-local' | 'month' | 'week' | 'time'

type Props = {
  type: DateTimeType
  label: string
  name?: string
  disabled?: boolean
  onChange?: (value: string) => void
}

const pad = (value: number) => String(value).padStart(2, '0')
const options = (from: number, to: number, suffix: string) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: pad(from + i), label: `${from + i}${suffix}` }))
const years = options(1900, 2100, '년')
const months = options(1, 12, '월')
const hours = options(0, 23, '시')
const minutes = options(0, 59, '분')

export function DateTimeDropdown({ type, label, name, disabled, onChange }: Props) {
  const id = useId()
  const [parts, setParts] = useState({ year: '', month: '', day: '', week: '', hour: '', minute: '' })
  const hasDate = type === 'date' || type === 'datetime-local'
  const hasMonth = hasDate || type === 'month'
  const hasYear = hasMonth || type === 'week'
  const hasTime = type === 'time' || type === 'datetime-local'
  const dayCount = parts.year && parts.month ? new Date(Date.UTC(Number(parts.year), Number(parts.month), 0)).getUTCDate() : 31
  const weekCount = parts.year ? isoWeeks(Number(parts.year)) : 53

  function update(key: keyof typeof parts, value: string) {
    const next = { ...parts, [key]: value }
    if (next.year && next.month && Number(next.day) > new Date(Date.UTC(Number(next.year), Number(next.month), 0)).getUTCDate()) next.day = ''
    if (next.year && Number(next.week) > isoWeeks(Number(next.year))) next.week = ''
    setParts(next)
    const date = next.year && next.month && next.day ? `${next.year}-${next.month}-${next.day}` : ''
    const time = next.hour && next.minute ? `${next.hour}:${next.minute}` : ''
    const result = type === 'date' ? date
      : type === 'datetime-local' ? (date && time ? `${date}T${time}` : '')
      : type === 'month' ? (next.year && next.month ? `${next.year}-${next.month}` : '')
      : type === 'week' ? (next.year && next.week ? `${next.year}-W${next.week}` : '') : time
    onChange?.(result)
  }

  const fields = [
    ...(hasYear ? [{ key: 'year' as const, label: '연도', values: years }] : []),
    ...(hasMonth ? [{ key: 'month' as const, label: '월', values: months }] : []),
    ...(hasDate ? [{ key: 'day' as const, label: '일', values: options(1, dayCount, '일') }] : []),
    ...(type === 'week' ? [{ key: 'week' as const, label: '주', values: options(1, weekCount, '주') }] : []),
    ...(hasTime ? [{ key: 'hour' as const, label: '시', values: hours }, { key: 'minute' as const, label: '분', values: minutes }] : []),
  ]
  const date = parts.year && parts.month && parts.day ? `${parts.year}-${parts.month}-${parts.day}` : ''
  const time = parts.hour && parts.minute ? `${parts.hour}:${parts.minute}` : ''
  const value = type === 'date' ? date : type === 'datetime-local' ? (date && time ? `${date}T${time}` : '') : type === 'month' ? (parts.year && parts.month ? `${parts.year}-${parts.month}` : '') : type === 'week' ? (parts.year && parts.week ? `${parts.year}-W${parts.week}` : '') : time

  return <fieldset className="date-dropdown" disabled={disabled}><legend>{label}</legend><div className="date-dropdown-fields">{fields.map((field) => <Dropdown key={field.key} id={`${id}-${field.key}`} aria-label={`${label} ${field.label}`} placeholder={field.label} value={parts[field.key]} onValueChange={(selected) => update(field.key, selected)} disabled={disabled} options={field.values} />)}</div>{name && <input type="hidden" name={name} value={value} disabled={disabled} />}</fieldset>
}
