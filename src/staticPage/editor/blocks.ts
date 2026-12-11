import { Node } from '@tiptap/core'
import type { DOMOutputSpec } from '@tiptap/pm/model'
import { mediaUrl } from './media'

/** 문서 최상위에 놓이는 블록 노드 그룹 */
export const BLOCK_GROUP = 'ssBlock'

export type Align = 'left' | 'center' | 'right'
export type GalleryLayout = 'left' | 'right' | 'col1' | 'col2' | 'col3'
export type GalleryItem = { src: string; alt: string; title: string; description: string }

const alignClass = (align: Align) => align === 'center' ? ' ss-align-center' : align === 'right' ? ' ss-align-right' : ''
const parseAlign = (element: HTMLElement): Align => element.classList.contains('ss-align-center') ? 'center' : element.classList.contains('ss-align-right') ? 'right' : 'left'
/** 노드 renderHTML에서 class를 직접 만들기 때문에 속성은 HTML에 따로 쓰지 않는다. */
const hidden = { renderHTML: () => ({}) }
const alignAttribute = { default: 'left' as Align, parseHTML: parseAlign, ...hidden }

/** 문서는 블록만 담는다. */
export const PageDocument = Node.create({ name: 'doc', topNode: true, content: `${BLOCK_GROUP}*` })

export const SsTitle = Node.create({
  name: 'ssTitle', group: BLOCK_GROUP, content: 'text*', marks: 'bold italic underline strike link', defining: true, isolating: true,
  addAttributes: () => ({ align: alignAttribute }),
  parseHTML: () => [{ tag: 'section.ss-title', contentElement: 'h2' }],
  renderHTML: ({ node }) => ['section', { class: `ss-block ss-title${alignClass(node.attrs.align)}` }, ['h2', 0]],
})

export const SsText = Node.create({
  name: 'ssText', group: BLOCK_GROUP, content: 'paragraph+', defining: true, isolating: true,
  addAttributes: () => ({ align: alignAttribute }),
  parseHTML: () => [{ tag: 'section.ss-text' }],
  renderHTML: ({ node }) => ['section', { class: `ss-block ss-text${alignClass(node.attrs.align)}` }, 0],
})

export const SsList = Node.create({
  name: 'ssList', group: BLOCK_GROUP, content: 'listItem+', defining: true, isolating: true,
  addAttributes: () => ({
    align: alignAttribute,
    ordered: { default: false, parseHTML: (element: HTMLElement) => Boolean(element.querySelector(':scope > ol')), ...hidden },
  }),
  parseHTML: () => [{ tag: 'section.ss-list', contentElement: (element: HTMLElement) => element.querySelector('ul, ol') ?? element }],
  renderHTML: ({ node }) => ['section', { class: `ss-block ss-list${alignClass(node.attrs.align)}` }, [node.attrs.ordered ? 'ol' : 'ul', 0]],
})

/** 이미지를 아직 고르지 않은 블록의 자리표시. 게시 HTML에서는 빠진다. */
const placeholder = (text: string): DOMOutputSpec => ['div', { class: 'ss-editor-placeholder', 'data-editor-only': 'true' }, text]
const image = (src: string, alt: string): DOMOutputSpec => ['img', { src: mediaUrl(src), alt }]

export const SsImage = Node.create({
  name: 'ssImage', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    src: { default: '', parseHTML: (element: HTMLElement) => element.querySelector('img')?.getAttribute('src') ?? '', ...hidden },
    alt: { default: '', parseHTML: (element: HTMLElement) => element.querySelector('img')?.getAttribute('alt') ?? '', ...hidden },
    href: { default: '', parseHTML: (element: HTMLElement) => element.querySelector('a')?.getAttribute('href') ?? '', ...hidden },
    align: alignAttribute,
    viewer: { default: false, parseHTML: (element: HTMLElement) => element.getAttribute('data-viewer') === 'true', ...hidden },
  }),
  parseHTML: () => [{ tag: 'figure.ss-image' }],
  renderHTML: ({ node }) => {
    const { src, alt, href, align, viewer } = node.attrs
    const content = src ? image(src, alt) : placeholder('이미지를 선택하세요')
    return ['figure', { class: `ss-block ss-image${alignClass(align)}`, 'data-viewer': viewer && src ? 'true' : null }, href && src ? ['a', { href }, content] : content]
  },
})

export const SsGallery = Node.create({
  name: 'ssGallery', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    layout: { default: 'col2' as GalleryLayout, parseHTML: (element: HTMLElement) => element.getAttribute('data-layout') ?? 'col2', ...hidden },
    showTitle: { default: true, parseHTML: (element: HTMLElement) => Boolean(element.querySelector('.ss-gallery-title')), ...hidden },
    showDescription: { default: true, parseHTML: (element: HTMLElement) => Boolean(element.querySelector('.ss-gallery-desc')), ...hidden },
    viewer: { default: false, parseHTML: (element: HTMLElement) => element.getAttribute('data-viewer') === 'true', ...hidden },
    items: {
      default: [] as GalleryItem[],
      parseHTML: (element: HTMLElement) => Array.from(element.querySelectorAll('.ss-gallery-item')).map((item) => ({
        src: item.querySelector('img')?.getAttribute('src') ?? '', alt: item.querySelector('img')?.getAttribute('alt') ?? '',
        title: item.querySelector('.ss-gallery-title')?.textContent ?? '', description: item.querySelector('.ss-gallery-desc')?.textContent ?? '',
      })),
      ...hidden,
    },
  }),
  parseHTML: () => [{ tag: 'section.ss-gallery' }],
  renderHTML: ({ node }) => {
    const { layout, showTitle, showDescription, viewer } = node.attrs
    const items = node.attrs.items as GalleryItem[]
    const children: DOMOutputSpec[] = items.map((item) => {
      const body: DOMOutputSpec[] = []
      if (showTitle && item.title) body.push(['h3', { class: 'ss-gallery-title' }, item.title])
      if (showDescription && item.description) body.push(['p', { class: 'ss-gallery-desc' }, item.description])
      return ['div', { class: 'ss-gallery-item' }, ['figure', { class: 'ss-gallery-media' }, item.src ? image(item.src, item.alt) : placeholder('이미지를 선택하세요')], ...(body.length ? [['div', { class: 'ss-gallery-body' }, ...body] as DOMOutputSpec] : [])]
    })
    return ['section', { class: `ss-block ss-gallery ss-gallery--${layout}`, 'data-layout': layout, 'data-viewer': viewer ? 'true' : null }, ...(children.length ? children : [placeholder('이미지를 추가하세요')])]
  },
})

export const SsButton = Node.create({
  name: 'ssButton', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    label: { default: '바로가기', parseHTML: (element: HTMLElement) => element.querySelector('a')?.textContent ?? '', ...hidden },
    href: { default: '', parseHTML: (element: HTMLElement) => element.querySelector('a')?.getAttribute('href') ?? '', ...hidden },
    align: { ...alignAttribute, default: 'center' as Align },
    variant: { default: 'fill', parseHTML: (element: HTMLElement) => element.querySelector('.ss-btn--outline') ? 'outline' : 'fill', ...hidden },
  }),
  parseHTML: () => [{ tag: 'div.ss-button' }],
  renderHTML: ({ node }) => {
    const { label, href, align, variant } = node.attrs
    return ['div', { class: `ss-block ss-button ss-align-${align}` }, ['a', { class: `ss-btn ss-btn--${variant}`, href: href || null }, label || '바로가기']]
  },
})

export const SsDivider = Node.create({
  name: 'ssDivider', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    lineStyle: { default: 'solid', parseHTML: (element: HTMLElement) => element.classList.contains('ss-divider--dashed') ? 'dashed' : 'solid', ...hidden },
    spacing: { default: 'md', parseHTML: (element: HTMLElement) => ['sm', 'md', 'lg'].find((size) => element.classList.contains(`ss-space--${size}`)) ?? 'md', ...hidden },
  }),
  parseHTML: () => [{ tag: 'div.ss-divider' }],
  renderHTML: ({ node }) => ['div', { class: `ss-block ss-divider ss-divider--${node.attrs.lineStyle} ss-space--${node.attrs.spacing}` }, ['hr']],
})

export const SsTable = Node.create({
  name: 'ssTable', group: BLOCK_GROUP, content: 'table', isolating: true,
  parseHTML: () => [{ tag: 'div.ss-table' }],
  renderHTML: () => ['div', { class: 'ss-block ss-table' }, 0],
})

export const blockNodes = [SsTitle, SsText, SsList, SsImage, SsGallery, SsButton, SsDivider, SsTable]
