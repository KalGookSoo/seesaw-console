/**
 * 정적 컨텐츠 블록 = 카테고리의 게시글 하나.
 * 블록 설정은 본문 HTML 최상위 요소의 class(ss-*)와 data-* 속성에 담는다(테이블 변경 없음).
 * 글 블록은 감싸는 요소 없이 편집기 HTML을 그대로 쓴다.
 */
export type BlockKind = 'text' | 'buttons' | 'bars' | 'gallery' | 'slide' | 'divider' | 'table' | 'video' | 'map'
export type ArticleType = 'HTML' | 'BUTTON_GROUP' | 'IMAGE' | 'CAROUSEL' | 'TABLE' | 'VIDEO' | 'MAP'
export type LinkAction = 'url' | 'page' | 'tel' | 'sms' | 'email' | 'top'
export type LinkItem = { icon: string; label: string; action: LinkAction; value: string }
export type MediaItem = { src: string; title: string; description: string }
export type GalleryLayout = 'grid' | 'card' | 'list' | 'masonry' | 'scroll' | 'featured' | 'circle'

export type BlockModel =
  | { kind: 'text'; html: string }
  | { kind: 'table'; html: string; style: 'basic' | 'lined' | 'striped' | 'header'; zoom: boolean }
  | { kind: 'buttons'; items: LinkItem[] }
  | { kind: 'bars'; variant: 'fill' | 'line'; items: LinkItem[] }
  | { kind: 'gallery'; title: string; layout: GalleryLayout; columns: 1 | 2 | 3; viewer: boolean; items: MediaItem[] }
  | { kind: 'slide'; effect: 'slide' | 'fade' | 'none'; interval: number; autoplay: boolean; items: MediaItem[] }
  | { kind: 'divider'; style: 'blank' | 'solid' | 'dashed'; size: 's' | 'm' | 'l' }
  | { kind: 'video'; url: string; caption: string }
  | { kind: 'map'; name: string; address: string }

export const LIMITS = { blockName: 30, buttons: 4, bars: 10, galleryTitle: 20, mediaItems: 30, itemTitle: 30, itemDescription: 100, label: 20, tableRows: 50, tableCols: 8, mapName: 20, mapAddress: 30, caption: 60 } as const

export const blockInfo: Record<BlockKind, { name: string; description: string; articleType: ArticleType; icon: string }> = {
  text: { name: '글', description: '제목·문단·목록·표·이미지를 자유롭게 쓰는 글', articleType: 'HTML', icon: '✎' },
  buttons: { name: '네모 버튼', description: '아이콘과 이름이 있는 버튼 최대 4개', articleType: 'BUTTON_GROUP', icon: '▦' },
  bars: { name: '막대 버튼', description: '가로로 긴 버튼을 여러 개 쌓기', articleType: 'BUTTON_GROUP', icon: '▤' },
  gallery: { name: '이미지 여러 장', description: '7가지 배치와 크게 보기', articleType: 'IMAGE', icon: '▣' },
  slide: { name: '슬라이드', description: '이미지를 넘겨 보는 슬라이드', articleType: 'CAROUSEL', icon: '◫' },
  divider: { name: '구분선', description: '여백·실선·점선', articleType: 'HTML', icon: '―' },
  table: { name: '표', description: '최대 50행 8열, 셀 합치기', articleType: 'TABLE', icon: '▥' },
  video: { name: '동영상', description: '유튜브 주소로 넣기', articleType: 'VIDEO', icon: '▶' },
  map: { name: '지도', description: '장소 이름과 주소, 지도 연결', articleType: 'MAP', icon: '⌖' },
}

export const paletteGroups: { name: string; kinds: BlockKind[] }[] = [
  { name: '글', kinds: ['text'] },
  { name: '버튼', kinds: ['buttons', 'bars'] },
  { name: '이미지', kinds: ['gallery', 'slide'] },
  { name: '레이아웃', kinds: ['divider', 'table'] },
  { name: '미디어', kinds: ['video', 'map'] },
]

export const linkActions: Record<LinkAction, { name: string; placeholder: string }> = {
  url: { name: '웹 주소', placeholder: 'https://' },
  page: { name: '사이트 메뉴', placeholder: '' },
  tel: { name: '전화 걸기', placeholder: '010-0000-0000' },
  sms: { name: '문자 보내기', placeholder: '010-0000-0000' },
  email: { name: '메일 보내기', placeholder: 'name@example.com' },
  top: { name: '맨 위로', placeholder: '' },
}

export const buttonIcons = ['📞', '💬', '✉️', '📍', '🔗', '📅', '🛒', '⭐', '📷', '🏠', '⬆️', 'ℹ️']

export const galleryLayouts: Record<GalleryLayout, string> = { grid: '바둑판', card: '카드', list: '목록', masonry: '벽돌', scroll: '가로 넘기기', featured: '큰 사진 강조', circle: '원형' }
export const tableStyles = { basic: '기본', lined: '선', striped: '줄무늬', header: '머리글 강조' } as const

export function defaultBlock(kind: BlockKind): BlockModel {
  switch (kind) {
    case 'text': return { kind, html: '<p>내용을 입력해 주세요.</p>' }
    case 'table': return { kind, style: 'lined', zoom: false, html: '<table><tbody><tr><th><p>항목</p></th><th><p>내용</p></th></tr><tr><td><p></p></td><td><p></p></td></tr><tr><td><p></p></td><td><p></p></td></tr></tbody></table>' }
    case 'buttons': return { kind, items: [{ icon: '📞', label: '전화', action: 'tel', value: '' }, { icon: '📍', label: '오시는 길', action: 'url', value: '' }, { icon: '⬆️', label: '맨 위로', action: 'top', value: '' }] }
    case 'bars': return { kind, variant: 'fill', items: [{ icon: '', label: '자세히 보기', action: 'url', value: '' }] }
    case 'gallery': return { kind, title: '', layout: 'grid', columns: 2, viewer: true, items: [] }
    case 'slide': return { kind, effect: 'slide', interval: 3, autoplay: true, items: [] }
    case 'divider': return { kind, style: 'solid', size: 'm' }
    case 'video': return { kind, url: '', caption: '' }
    case 'map': return { kind, name: '', address: '' }
  }
}

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function youtubeId(url: string): string | null {
  const match = url.trim().match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  return match ? match[1] : null
}

export function linkHref(item: LinkItem): string {
  const value = item.value.trim()
  switch (item.action) {
    case 'tel': return `tel:${value.replace(/[^0-9+-]/g, '')}`
    case 'sms': return `sms:${value.replace(/[^0-9+-]/g, '')}`
    case 'email': return `mailto:${value}`
    case 'top': return '#top'
    case 'page': return `/categories/${encodeURIComponent(value)}`
    default: return /^https?:\/\//i.test(value) ? value : value ? `https://${value}` : '#'
  }
}

function linkValue(action: LinkAction, element: Element): string {
  const href = element.getAttribute('href') ?? ''
  if (action === 'page') return element.getAttribute('data-category-id') ?? ''
  if (action === 'tel' || action === 'sms') return href.replace(/^(tel|sms):/, '')
  if (action === 'email') return href.replace(/^mailto:/, '')
  if (action === 'top') return ''
  return href === '#' ? '' : href
}

function linkAttrs(item: LinkItem, className: string) {
  const category = item.action === 'page' ? ` data-category-id="${escape(item.value)}"` : ''
  return `class="${className}" href="${escape(linkHref(item))}" data-action="${item.action}"${category}`
}

function mediaHtml(item: MediaItem, className: string) {
  const caption = item.title || item.description
    ? `<figcaption>${item.title ? `<strong>${escape(item.title)}</strong>` : ''}${item.description ? `<span>${escape(item.description)}</span>` : ''}</figcaption>`
    : ''
  return `<figure class="${className}"><img src="${escape(item.src)}" alt="${escape(item.title)}">${caption}</figure>`
}

/** 블록 설정을 저장할 HTML로 만든다. */
export function blockToHtml(block: BlockModel): string {
  switch (block.kind) {
    case 'text': return block.html
    case 'table': return `<div class="ss-block ss-table" data-block="table" data-style="${block.style}" data-zoom="${block.zoom}">${block.html}</div>`
    case 'buttons': return `<div class="ss-block ss-buttons" data-block="buttons">${block.items.map((item) => `<a ${linkAttrs(item, 'ss-button')}><span class="ss-button-icon">${escape(item.icon)}</span><span class="ss-button-label">${escape(item.label)}</span></a>`).join('')}</div>`
    case 'bars': return `<div class="ss-block ss-bars" data-block="bars" data-variant="${block.variant}">${block.items.map((item) => `<a ${linkAttrs(item, 'ss-bar')}>${escape(item.label)}</a>`).join('')}</div>`
    case 'gallery': return `<div class="ss-block ss-gallery" data-block="gallery" data-layout="${block.layout}" data-columns="${block.columns}" data-viewer="${block.viewer}">${block.title ? `<h3 class="ss-block-title">${escape(block.title)}</h3>` : ''}${block.items.map((item) => mediaHtml(item, 'ss-gallery-item')).join('')}</div>`
    case 'slide': return `<div class="ss-block ss-slide" data-block="slide" data-effect="${block.effect}" data-interval="${block.interval}" data-autoplay="${block.autoplay}">${block.items.map((item) => mediaHtml(item, 'ss-slide-item')).join('')}</div>`
    case 'divider': return `<div class="ss-block ss-divider" data-block="divider" data-style="${block.style}" data-size="${block.size}"><hr></div>`
    case 'video': {
      const id = youtubeId(block.url)
      const body = id ? `<a class="ss-video-link" href="https://www.youtube.com/watch?v=${id}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${escape(block.caption || '동영상')}"></a>` : ''
      return `<div class="ss-block ss-video" data-block="video"${id ? ` data-youtube="${id}"` : ''}>${body}${block.caption ? `<p class="ss-caption">${escape(block.caption)}</p>` : ''}</div>`
    }
    case 'map': return `<div class="ss-block ss-map" data-block="map" data-address="${escape(block.address)}"><strong class="ss-map-name">${escape(block.name)}</strong><p class="ss-map-address">${escape(block.address)}</p>${block.address ? `<a class="ss-map-link" href="https://map.naver.com/p/search/${encodeURIComponent(block.address)}">네이버 지도에서 보기</a>` : ''}</div>`
  }
}

const KINDS: BlockKind[] = ['buttons', 'bars', 'gallery', 'slide', 'divider', 'table', 'video', 'map']
const oneOf = <T extends string>(value: string | null, options: readonly T[], fallback: T): T => (options as readonly string[]).includes(value ?? '') ? value as T : fallback
const text = (element: Element | null) => element?.textContent?.trim() ?? ''

function parseLinks(root: Element, selector: string): LinkItem[] {
  return Array.from(root.querySelectorAll(selector)).map((element) => {
    const action = oneOf(element.getAttribute('data-action'), Object.keys(linkActions) as LinkAction[], 'url')
    const icon = text(element.querySelector('.ss-button-icon'))
    const label = element.querySelector('.ss-button-label') ? text(element.querySelector('.ss-button-label')) : text(element)
    return { icon, label, action, value: linkValue(action, element) }
  })
}

function parseMedia(root: Element, selector: string): MediaItem[] {
  return Array.from(root.querySelectorAll(selector)).map((figure) => ({
    src: figure.querySelector('img')?.getAttribute('src') ?? '',
    title: text(figure.querySelector('figcaption strong')),
    description: text(figure.querySelector('figcaption span')),
  })).filter((item) => item.src)
}

/** 저장된 HTML을 블록 설정으로 되돌린다. 알 수 없는 HTML은 글 블록이다. */
export function htmlToBlock(html: string): BlockModel {
  const document = new DOMParser().parseFromString(html, 'text/html')
  const root = document.body.firstElementChild
  const kind = root?.getAttribute('data-block') as BlockKind | null
  if (!root || !kind || !KINDS.includes(kind) || document.body.children.length !== 1) return { kind: 'text', html }
  switch (kind) {
    case 'table': {
      const fallback = defaultBlock('table') as Extract<BlockModel, { kind: 'table' }>
      return { kind, html: root.querySelector('table')?.outerHTML ?? fallback.html, style: oneOf(root.getAttribute('data-style'), ['basic', 'lined', 'striped', 'header'] as const, 'lined'), zoom: root.getAttribute('data-zoom') === 'true' }
    }
    case 'buttons': return { kind, items: parseLinks(root, '.ss-button') }
    case 'bars': return { kind, variant: oneOf(root.getAttribute('data-variant'), ['fill', 'line'] as const, 'fill'), items: parseLinks(root, '.ss-bar') }
    case 'gallery': return { kind, title: text(root.querySelector('.ss-block-title')), layout: oneOf(root.getAttribute('data-layout'), Object.keys(galleryLayouts) as GalleryLayout[], 'grid'), columns: Number(oneOf(root.getAttribute('data-columns'), ['1', '2', '3'] as const, '2')) as 1 | 2 | 3, viewer: root.getAttribute('data-viewer') !== 'false', items: parseMedia(root, '.ss-gallery-item') }
    case 'slide': {
      const interval = Number(root.getAttribute('data-interval'))
      return { kind, effect: oneOf(root.getAttribute('data-effect'), ['slide', 'fade', 'none'] as const, 'slide'), interval: interval >= 0.5 && interval <= 3 ? Math.round(interval * 2) / 2 : 3, autoplay: root.getAttribute('data-autoplay') !== 'false', items: parseMedia(root, '.ss-slide-item') }
    }
    case 'divider': return { kind, style: oneOf(root.getAttribute('data-style'), ['blank', 'solid', 'dashed'] as const, 'solid'), size: oneOf(root.getAttribute('data-size'), ['s', 'm', 'l'] as const, 'm') }
    case 'video': {
      const id = root.getAttribute('data-youtube')
      return { kind, url: id ? `https://www.youtube.com/watch?v=${id}` : '', caption: text(root.querySelector('.ss-caption')) }
    }
    case 'map': return { kind, name: text(root.querySelector('.ss-map-name')), address: root.getAttribute('data-address') ?? '' }
  }
  return { kind: 'text', html }
}

/** 저장할 때 막을 입력 오류. 없으면 빈 문자열. */
export function validateBlock(block: BlockModel): string {
  switch (block.kind) {
    case 'text': return block.html.replace(/<p><\/p>/g, '').trim() ? '' : '내용을 입력해 주세요.'
    case 'table': return ''
    case 'buttons':
    case 'bars': {
      if (block.items.length === 0) return '버튼을 하나 이상 추가해 주세요.'
      const missing = block.items.findIndex((item) => !item.label.trim() || (item.action !== 'top' && !item.value.trim()))
      return missing >= 0 ? `${missing + 1}번째 버튼의 이름과 연결할 곳을 입력해 주세요.` : ''
    }
    case 'gallery':
    case 'slide': return block.items.length ? '' : '이미지를 한 장 이상 추가해 주세요.'
    case 'divider': return ''
    case 'video': return youtubeId(block.url) ? '' : '유튜브 동영상 주소를 입력해 주세요.'
    case 'map': return block.name.trim() && block.address.trim() ? '' : '장소 이름과 주소를 입력해 주세요.'
  }
}

/** 콘솔에서 이미지가 보이도록 저장된 상대 주소(/api/attachments/..)를 API 주소로 바꾼다. */
export function toDisplayHtml(html: string, apiBase: string) {
  return html.replace(/(src=")(\/api\/attachments\/)/g, `$1${apiBase}$2`)
}

/** 화면용 API 주소를 저장용 상대 주소로 되돌린다. */
export function toStoredHtml(html: string, apiBase: string) {
  return html.split(`src="${apiBase}/api/attachments/`).join('src="/api/attachments/')
}
