import type { JSONContent } from '@tiptap/core'
import type { GalleryLayout } from './blocks'

export type PaletteItem = { id: string; label: string; description: string; create: () => JSONContent }
export type PaletteGroup = { id: string; label: string; items: PaletteItem[] }

const paragraph = (text: string): JSONContent => text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' }
const cell = (type: 'tableHeader' | 'tableCell', text = ''): JSONContent => ({ type, content: [paragraph(text)] })

export const createTitle = (text = '타이틀을 입력하세요'): JSONContent => ({ type: 'ssTitle', attrs: { align: 'left' }, content: text ? [{ type: 'text', text }] : [] })
export const createText = (text = '본문을 입력하세요.'): JSONContent => ({ type: 'ssText', attrs: { align: 'left' }, content: [paragraph(text)] })
export const createList = (ordered: boolean): JSONContent => ({ type: 'ssList', attrs: { align: 'left', ordered }, content: ['첫 번째 항목', '두 번째 항목'].map((text) => ({ type: 'listItem', content: [paragraph(text)] })) })
export const createImage = (): JSONContent => ({ type: 'ssImage', attrs: { src: '', alt: '', href: '', align: 'center', viewer: false } })
export const createGallery = (layout: GalleryLayout): JSONContent => {
  const count = layout === 'col3' ? 3 : layout === 'col2' ? 2 : 1
  return { type: 'ssGallery', attrs: { layout, showTitle: true, showDescription: true, viewer: false, items: Array.from({ length: count }, () => ({ src: '', alt: '', title: '타이틀', description: '설명을 입력하세요.' })) } }
}
export const createVideo = (): JSONContent => ({ type: 'ssVideo', attrs: { videoId: '' } })
export const createSlide = (): JSONContent => ({ type: 'ssSlide', attrs: { autoplay: true, viewer: false, items: [] } })
export const createMap = (): JSONContent => ({ type: 'ssMap', attrs: { name: '', address: '', lat: '', lng: '' } })
export const createButton = (): JSONContent => ({ type: 'ssButton', attrs: { label: '바로가기', href: '', align: 'center', variant: 'fill' } })
export const createDivider = (): JSONContent => ({ type: 'ssDivider', attrs: { lineStyle: 'solid', spacing: 'md' } })
export const createTable = (rows = 3, columns = 3): JSONContent => ({
  type: 'ssTable',
  content: [{ type: 'table', content: Array.from({ length: rows }, (_, row) => ({ type: 'tableRow', content: Array.from({ length: columns }, () => cell(row === 0 ? 'tableHeader' : 'tableCell', row === 0 ? '항목' : '')) })) }],
})

/** 구성요소 팔레트. 2·3단계 블록은 각 단계에서 이 목록에 추가한다. */
export const paletteGroups: PaletteGroup[] = [
  { id: 'text', label: '텍스트', items: [
    { id: 'title', label: '타이틀 텍스트', description: '큰 제목 한 줄', create: () => createTitle() },
    { id: 'text', label: '본문형 텍스트', description: '문단으로 된 본문', create: () => createText() },
    { id: 'bullet', label: '목록형 텍스트', description: '기호형 목록', create: () => createList(false) },
    { id: 'ordered', label: '번호 목록', description: '번호형 목록', create: () => createList(true) },
  ] },
  { id: 'image', label: '이미지', items: [
    { id: 'image', label: '이미지 한 장', description: '이미지와 링크', create: createImage },
    { id: 'image-left', label: '이미지+텍스트(왼쪽)', description: '이미지 왼쪽, 글 오른쪽', create: () => createGallery('left') },
    { id: 'image-right', label: '이미지+텍스트(오른쪽)', description: '글 왼쪽, 이미지 오른쪽', create: () => createGallery('right') },
    { id: 'gallery-1', label: '1단 이미지', description: '한 줄에 한 장', create: () => createGallery('col1') },
    { id: 'gallery-2', label: '2단 이미지', description: '한 줄에 두 장', create: () => createGallery('col2') },
    { id: 'gallery-3', label: '3단 이미지', description: '한 줄에 세 장', create: () => createGallery('col3') },
  ] },
  { id: 'media', label: '미디어', items: [
    { id: 'video', label: '동영상', description: '유튜브 동영상', create: createVideo },
    { id: 'slide', label: '전환효과 이미지', description: '여러 장을 넘겨 보기', create: createSlide },
    { id: 'map', label: '지도', description: '장소 위치와 지도', create: createMap },
  ] },
  { id: 'etc', label: '기타', items: [
    { id: 'button', label: '버튼', description: '링크로 이동하는 버튼', create: createButton },
    { id: 'divider', label: '구분선', description: '영역 나누기', create: createDivider },
    { id: 'table', label: '표', description: '행·열 표', create: () => createTable() },
  ] },
]

export type PageTemplate = { id: string; label: string; description: string; document: () => JSONContent }

const doc = (...content: JSONContent[]): JSONContent => ({ type: 'doc', content })

/** 페이지 추가 템플릿(1단계 블록만 사용) */
export const pageTemplates: PageTemplate[] = [
  { id: 'image-button', label: '이미지+버튼', description: '대표 이미지와 안내 문구, 이동 버튼', document: () => doc(createImage(), createTitle('모임을 소개합니다'), createText('간단한 소개 문구를 입력하세요.'), createButton()) },
  { id: 'image-text', label: '이미지+텍스트', description: '이미지와 글을 번갈아 배치', document: () => doc(createTitle('소개'), createGallery('left'), createGallery('right')) },
  { id: 'gallery', label: '갤러리', description: '여러 장의 이미지를 격자로', document: () => doc(createTitle('갤러리'), createGallery('col3'), createGallery('col3')) },
  { id: 'text', label: '텍스트', description: '제목, 본문, 목록, 구분선', document: () => doc(createTitle(), createText(), createDivider(), createList(false)) },
  { id: 'blank', label: '빈 페이지', description: '블록 없이 시작', document: () => doc() },
]
