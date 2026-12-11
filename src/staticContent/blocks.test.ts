import { expect, test } from 'vitest'
import type { BlockKind, BlockModel } from './blocks'
import { blockToHtml, defaultBlock, htmlToBlock, linkHref, toDisplayHtml, toStoredHtml, validateBlock, youtubeId } from './blocks'

const samples: BlockModel[] = [
  { kind: 'buttons', items: [{ icon: '📞', label: '전화', action: 'tel', value: '010-1234-5678' }, { icon: '🔗', label: '공지', action: 'page', value: 'cat-1' }, { icon: '⬆️', label: '위로', action: 'top', value: '' }] },
  { kind: 'bars', variant: 'line', items: [{ icon: '', label: '메일 <문의>', action: 'email', value: 'a@b.kr' }, { icon: '', label: '홈', action: 'url', value: 'https://seesaw.me.kr' }] },
  { kind: 'gallery', title: '전경', layout: 'masonry', columns: 3, viewer: false, items: [{ src: 'blob:x', title: '정문', description: '설명' }, { src: '/api/attachments/1', title: '', description: '' }] },
  { kind: 'slide', effect: 'fade', interval: 1.5, autoplay: false, items: [{ src: 'blob:y', title: '하나', description: '' }] },
  { kind: 'divider', style: 'dashed', size: 'l' },
  { kind: 'table', style: 'striped', zoom: true, html: '<table><tbody><tr><td><p>1</p></td></tr></tbody></table>' },
  { kind: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', caption: '소개' },
  { kind: 'map', name: '시소', address: '대전 서구 둔산로 1' },
]

test.each(samples)('$kind 블록은 HTML로 저장했다가 그대로 되돌린다', (block) => {
  expect(htmlToBlock(blockToHtml(block))).toEqual(block)
})

test('알 수 없는 HTML과 기존 게시글은 글 블록이다', () => {
  expect(htmlToBlock('<p>안녕</p>')).toEqual({ kind: 'text', html: '<p>안녕</p>' })
  expect(htmlToBlock('<div data-block="unknown"></div>').kind).toBe('text')
})

test('기본 블록은 모두 만들 수 있다', () => {
  for (const kind of ['text', 'buttons', 'bars', 'gallery', 'slide', 'divider', 'table', 'video', 'map'] as BlockKind[]) expect(blockToHtml(defaultBlock(kind)).length).toBeGreaterThan(0)
})

test('버튼 연결 주소를 동작별로 만든다', () => {
  expect(linkHref({ icon: '', label: '', action: 'tel', value: '010-1234-5678' })).toBe('tel:010-1234-5678')
  expect(linkHref({ icon: '', label: '', action: 'url', value: 'seesaw.me.kr' })).toBe('https://seesaw.me.kr')
  expect(linkHref({ icon: '', label: '', action: 'top', value: '' })).toBe('#top')
  expect(linkHref({ icon: '', label: '', action: 'page', value: 'c1' })).toBe('/categories/c1')
})

test('유튜브 주소에서 동영상 ID를 찾는다', () => {
  expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?t=1')).toBe('dQw4w9WgXcQ')
  expect(youtubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  expect(youtubeId('https://vimeo.com/1')).toBeNull()
})

test('입력이 빠진 블록은 저장하지 않는다', () => {
  expect(validateBlock(defaultBlock('gallery'))).toBe('이미지를 한 장 이상 추가해 주세요.')
  expect(validateBlock(defaultBlock('buttons'))).toContain('1번째 버튼')
  expect(validateBlock({ kind: 'video', url: 'https://example.com', caption: '' })).toBe('유튜브 동영상 주소를 입력해 주세요.')
  expect(validateBlock(defaultBlock('divider'))).toBe('')
})

test('첨부 이미지 주소를 화면용과 저장용으로 바꾼다', () => {
  const display = toDisplayHtml('<img src="/api/attachments/1">', 'http://api')
  expect(display).toBe('<img src="http://api/api/attachments/1">')
  expect(toStoredHtml(display, 'http://api')).toBe('<img src="/api/attachments/1">')
})
