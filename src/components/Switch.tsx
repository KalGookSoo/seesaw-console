import type { ComponentPropsWithRef } from 'react'

type SwitchProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'role'>

export function Switch({ className = '', ...props }: SwitchProps) {
  return <input type="checkbox" role="switch" className={`switch ${className}`.trim()} {...props} />
}
