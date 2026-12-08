import { expect, test } from 'vitest'
import { parseSiteTags } from './siteTags'

test('해시태그와 쉼표로 구분된 태그를 개별 항목으로 표시한다', () => {
  expect(parseSiteTags('#음식#전자기기 #리뷰, 생활 용품')).toEqual(['음식', '전자기기', '리뷰', '생활 용품'])
  expect(parseSiteTags('책, 독서')).toEqual(['책', '독서'])
  expect(parseSiteTags('###, ')).toEqual([])
})
