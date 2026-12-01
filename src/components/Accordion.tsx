import * as RadixAccordion from '@radix-ui/react-accordion'
import { createElement } from 'react'
import type { ReactNode } from 'react'

type AccordionItem = { value: string; title: string; description?: string; content: ReactNode; disabled?: boolean }
type AccordionProps = {
  items: AccordionItem[]
  headingLevel?: 2 | 3 | 4 | 5 | 6
  variant?: 'bordered' | 'separated'
} & ({ type: 'single'; defaultValue?: string; collapsible?: boolean } | { type: 'multiple'; defaultValue?: string[] })

export function Accordion({ items, headingLevel = 3, variant = 'bordered', ...props }: AccordionProps) {
  const children = items.map((item) => <RadixAccordion.Item className="accordion-item" value={item.value} disabled={item.disabled} key={item.value}>
    <RadixAccordion.Header asChild>{createElement(`h${headingLevel}`, { className: 'accordion-heading' }, <RadixAccordion.Trigger className="accordion-trigger">
      <span className="accordion-trigger-copy"><span className="accordion-title">{item.title}</span>{item.description && <span className="accordion-description">{item.description}</span>}</span>
      <svg className="accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </RadixAccordion.Trigger>)}</RadixAccordion.Header>
    <RadixAccordion.Content className="accordion-content"><div className="accordion-content-inner">{item.content}</div></RadixAccordion.Content>
  </RadixAccordion.Item>)
  const className = `accordion accordion--${variant}`
  return props.type === 'single'
    ? <RadixAccordion.Root className={className} type="single" defaultValue={props.defaultValue} collapsible={props.collapsible ?? true}>{children}</RadixAccordion.Root>
    : <RadixAccordion.Root className={className} type="multiple" defaultValue={props.defaultValue}>{children}</RadixAccordion.Root>
}
