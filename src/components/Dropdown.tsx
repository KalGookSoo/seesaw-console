import * as Select from '@radix-ui/react-select'

type DropdownProps = {
  id?: string
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  layer?: 'default' | 'modal'
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  options: { value: string; label: string; disabled?: boolean }[]
}

export function Dropdown({ id, name, value, defaultValue, onValueChange, disabled, required, invalid, layer = 'default', placeholder = '선택하세요', options, 'aria-label': ariaLabel, 'aria-describedby': ariaDescribedBy }: DropdownProps) {
  return (
    <Select.Root name={name} value={value} defaultValue={defaultValue} onValueChange={onValueChange} disabled={disabled} required={required}>
      <Select.Trigger id={id} className="dropdown-trigger" aria-label={ariaLabel} aria-describedby={ariaDescribedBy} aria-invalid={invalid || undefined}>
        <Select.Value placeholder={placeholder} /><Select.Icon className="dropdown-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></Select.Icon>
      </Select.Trigger>
      <Select.Portal><Select.Content className={`dropdown-content${layer === 'modal' ? ' dropdown-content--modal' : ''}`} position="popper" sideOffset={4} collisionPadding={12}>
        <Select.Viewport>{options.map((option) => <Select.Item key={option.value} value={option.value} disabled={option.disabled} className="dropdown-item"><Select.ItemText>{option.label}</Select.ItemText><Select.ItemIndicator aria-hidden="true">✓</Select.ItemIndicator></Select.Item>)}</Select.Viewport>
      </Select.Content></Select.Portal>
    </Select.Root>
  )
}
