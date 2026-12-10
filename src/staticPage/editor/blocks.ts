import { Node } from '@tiptap/core'
import type { DOMOutputSpec } from '@tiptap/pm/model'
import { mediaUrl } from './media'

/** 문서 최상위에 놓이는 블록 노드 그룹 */
export const BLOCK_GROUP = 'ssBlock'

export type Align = 'left' | 'center' | 'right'
export type GalleryLayout = 'left' | 'right' | 'col1' | 'col2' | 'col3'
export type GalleryItem = { src: string; alt: string; title: string; description: string }
export type SlideItem = { src: string; alt: string }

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

/** 유튜브 영상 ID(11자) */
export const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

/** 유튜브 주소(watch·youtu.be·shorts·embed·live) 또는 영상 ID에서 ID를 꺼낸다. */
export function parseYoutubeId(input: string): string | null {
  const value = input.trim()
  if (YOUTUBE_ID.test(value)) return value
  let url: URL
  try { url = new URL(value) } catch { return null }
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  const id = host === 'youtu.be' ? url.pathname.split('/')[1]
    : host === 'youtube.com' || host === 'youtube-nocookie.com'
      ? url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1]
      : undefined
  return id && YOUTUBE_ID.test(id) ? id : null
}

/** 동영상(2단계). 게시 HTML은 썸네일 링크 자리표시이고 웹앱이 플레이어로 바꾼다. */
export const SsVideo = Node.create({
  name: 'ssVideo', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    videoId: { default: '', parseHTML: (element: HTMLElement) => element.getAttribute('data-video-id') ?? '', ...hidden },
  }),
  parseHTML: () => [{ tag: 'div.ss-video' }],
  renderHTML: ({ node }) => {
    const { videoId } = node.attrs
    if (!YOUTUBE_ID.test(videoId)) return ['div', { class: 'ss-block ss-video-empty' }, placeholder('유튜브 주소를 입력하세요')]
    return ['div', { class: 'ss-block ss-video', 'data-block': 'video', 'data-provider': 'youtube', 'data-video-id': videoId },
      ['a', { class: 'ss-video-link', href: `https://www.youtube.com/watch?v=${videoId}` }, ['img', { src: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, alt: '유튜브 동영상' }]]]
  },
})

/** 전환효과 이미지(3단계). 스크립트가 없으면 가로 스크롤로 보이고 웹앱이 넘김 버튼·자동 넘김을 붙인다. */
export const SsSlide = Node.create({
  name: 'ssSlide', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    autoplay: { default: true, parseHTML: (element: HTMLElement) => element.getAttribute('data-autoplay') !== 'false', ...hidden },
    viewer: { default: false, parseHTML: (element: HTMLElement) => element.getAttribute('data-viewer') === 'true', ...hidden },
    items: {
      default: [] as SlideItem[],
      parseHTML: (element: HTMLElement) => Array.from(element.querySelectorAll('.ss-slide-item img')).map((img) => ({ src: img.getAttribute('src') ?? '', alt: img.getAttribute('alt') ?? '' })),
      ...hidden,
    },
  }),
  parseHTML: () => [{ tag: 'div.ss-slide' }],
  renderHTML: ({ node }) => {
    const items = (node.attrs.items as SlideItem[]).filter((item) => item.src)
    if (!items.length) return ['div', { class: 'ss-block ss-slide-empty' }, placeholder('슬라이드 이미지를 올리세요')]
    return ['div', { class: 'ss-block ss-slide', 'data-block': 'slide', 'data-autoplay': node.attrs.autoplay ? 'true' : 'false', 'data-viewer': node.attrs.viewer ? 'true' : null },
      ['div', { class: 'ss-slide-track' }, ...items.map((item): DOMOutputSpec => ['figure', { class: 'ss-slide-item' }, image(item.src, item.alt)])]]
  },
})

/** 위도·경도 문자열 형식(서버 정제 규칙과 같다) */
export const COORDINATE = /^-?\d{1,3}(\.\d{1,10})?$/

/** 지도(3단계). 스크립트가 없으면 지도 서비스 링크로 보이고 웹앱이 지도를 그린다. */
export const SsMap = Node.create({
  name: 'ssMap', group: BLOCK_GROUP, atom: true, selectable: true, draggable: false,
  addAttributes: () => ({
    name: { default: '', parseHTML: (element: HTMLElement) => element.getAttribute('data-name') ?? '', ...hidden },
    address: { default: '', parseHTML: (element: HTMLElement) => element.getAttribute('data-address') ?? '', ...hidden },
    lat: { default: '', parseHTML: (element: HTMLElement) => element.getAttribute('data-lat') ?? '', ...hidden },
    lng: { default: '', parseHTML: (element: HTMLElement) => element.getAttribute('data-lng') ?? '', ...hidden },
  }),
  parseHTML: () => [{ tag: 'div.ss-map' }],
  renderHTML: ({ node }) => {
    const { name, address, lat, lng } = node.attrs
    if (!COORDINATE.test(lat) || !COORDINATE.test(lng)) return ['div', { class: 'ss-block ss-map-empty' }, placeholder('주소를 검색해 장소를 지정하세요')]
    const label = name || address || '지도에서 보기'
    return ['div', { class: 'ss-block ss-map', 'data-block': 'map', 'data-lat': lat, 'data-lng': lng, 'data-name': name || null, 'data-address': address || null },
      ['a', { class: 'ss-map-link', href: `https://map.naver.com/p/search/${encodeURIComponent(address || name || `${lat},${lng}`)}` },
        ['strong', { class: 'ss-map-name' }, label], ...(address && address !== label ? [['span', { class: 'ss-map-address' }, address] as DOMOutputSpec] : [])]]
  },
})

export const blockNodes = [SsTitle, SsText, SsList, SsImage, SsGallery, SsButton, SsDivider, SsTable, SsVideo, SsSlide, SsMap]
