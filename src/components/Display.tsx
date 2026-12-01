import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

export function Spinner({ label = '불러오는 중' }: { label?: string }) {
  return <span className="spinner" role="status" aria-label={label}><span className="spinner-ring" aria-hidden="true" /></span>
}

type ProgressProps = ComponentPropsWithoutRef<'progress'> & { label: string }
export function Progress({ label, className = '', max = 100, ...props }: ProgressProps) {
  return <progress className={`progress ${className}`.trim()} aria-label={label} max={max} {...props} />
}

type MeterProps = ComponentPropsWithoutRef<'meter'> & { label: string }
export function Meter({ label, className = '', ...props }: MeterProps) {
  return <meter className={`meter ${className}`.trim()} aria-label={label} {...props} />
}

type CircularMeterProps = { label: string; value: number; max?: number }
export function CircularMeter({ label, value, max = 100 }: CircularMeterProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100
  const safeValue = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0
  const percent = Math.round((safeValue / safeMax) * 100)
  return <div className="circular-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={safeMax} aria-valuenow={safeValue} aria-valuetext={`${percent}% 사용 중`}>
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle className="circular-meter-track" cx="60" cy="60" r="49" /><circle className="circular-meter-value" cx="60" cy="60" r="49" pathLength="100" strokeDasharray={`${percent} 100`} /></svg>
    <div className="circular-meter-center" aria-hidden="true"><strong>{percent}%</strong><span>사용 중</span></div>
  </div>
}

export function FieldLabel({ className = '', ...props }: ComponentPropsWithoutRef<'label'>) {
  return <label className={`field-label ${className}`.trim()} {...props} />
}

export function Output({ className = '', ...props }: ComponentPropsWithoutRef<'output'>) {
  return <output className={`display-output ${className}`.trim()} {...props} />
}

type TextTag = 'p' | 'span' | 'strong' | 'em' | 'small' | 'code' | 'time' | 'mark' | 'kbd'
type TextProps = { as?: TextTag; children: ReactNode; className?: string; dateTime?: string }
export function Text({ as: Tag = 'p', className = '', ...props }: TextProps) {
  return <Tag className={`text-${Tag} ${className}`.trim()} {...props} />
}

export function Heading({ level = 2, className = '', ...props }: { level?: 2 | 3 | 4 | 5 | 6 } & ComponentPropsWithoutRef<'h2'>) {
  const Tag = `h${level}` as ElementType
  return <Tag className={`heading heading--${level} ${className}`.trim()} {...props} />
}

export function TextLink({ className = '', ...props }: ComponentPropsWithoutRef<'a'>) {
  return <a className={`text-link ${className}`.trim()} {...props} />
}

export function Image({ className = '', alt, ...props }: ComponentPropsWithoutRef<'img'> & { alt: string }) {
  return <img className={`display-image ${className}`.trim()} alt={alt} {...props} />
}

export function Separator({ className = '', ...props }: ComponentPropsWithoutRef<'hr'>) {
  return <hr className={`separator ${className}`.trim()} {...props} />
}
