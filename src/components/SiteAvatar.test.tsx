import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { SiteAvatar } from './SiteAvatar'

afterEach(cleanup)
test('사이트 이미지를 표시하고 불러오지 못하면 대체 아이콘을 표시한다', () => {
  const { container } = render(<SiteAvatar imageId="image-id" />)
  const image = container.querySelector('img')!
  expect(image.src).toContain('/api/attachments/image-id')
  fireEvent.error(image)
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('svg')).not.toBeNull()
})
test('전역 워크스페이스는 이미지를 사용하지 않는다', () => {
  const { container } = render(<SiteAvatar imageId="image-id" global />)
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('svg')).not.toBeNull()
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
})

test('이미지 주소를 직접 주면 첨부파일 주소 대신 사용한다', () => {
  const { container } = render(<SiteAvatar imageUrl="/icon-192.png" />)
  expect(container.querySelector('img')).toHaveAttribute('src', '/icon-192.png')
})
