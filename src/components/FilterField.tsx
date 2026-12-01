import { useId } from 'react'
import { Dropdown } from './Dropdown'

type FilterFieldProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string; disabled?: boolean }[]
  disabled?: boolean
}

export function FilterField({ label, value, onValueChange, options, disabled }: FilterFieldProps) {
  const id = useId()
  return <div className="filter-field"><label className="form-field-label" htmlFor={id}>{label}</label><Dropdown id={id} value={value} onValueChange={onValueChange} options={options} disabled={disabled} /></div>
}
