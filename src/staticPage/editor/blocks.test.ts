import { expect, test } from 'vitest'
import { parseYoutubeId } from './blocks'

test('유튜브 주소 형식별로 영상 ID를 꺼내고, 유튜브가 아니면 null을 돌려준다', () => {
  expect(parseYoutubeId('https://www.youtube.com/watch?v=M7lc1UVf-VE&t=10s')).toBe('M7lc1UVf-VE')
  expect(parseYoutubeId('https://youtu.be/M7lc1UVf-VE?si=abc')).toBe('M7lc1UVf-VE')
  expect(parseYoutubeId('https://youtube.com/shorts/M7lc1UVf-VE')).toBe('M7lc1UVf-VE')
  expect(parseYoutubeId('https://m.youtube.com/embed/M7lc1UVf-VE')).toBe('M7lc1UVf-VE')
  expect(parseYoutubeId('M7lc1UVf-VE')).toBe('M7lc1UVf-VE')
  expect(parseYoutubeId('https://vimeo.com/12345678901')).toBeNull()
  expect(parseYoutubeId('https://www.youtube.com/watch?v=short')).toBeNull()
})
