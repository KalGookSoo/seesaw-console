import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Button, ButtonLink } from './Button'

afterEach(cleanup)

test('기본 버튼은 폼을 제출하지 않고 클릭을 전달한다', () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>저장</Button>)
  const button = screen.getByRole('button', { name: '저장' })
  expect(button).toHaveAttribute('type', 'button')
  fireEvent.click(button)
  expect(onClick).toHaveBeenCalledOnce()
})

test('비활성 버튼은 클릭되지 않는다', () => {
  const onClick = vi.fn()
  render(<Button disabled onClick={onClick}>저장</Button>)
  const button = screen.getByRole('button', { name: '저장' })
  expect(button).toBeDisabled()
  fireEvent.click(button)
  expect(onClick).not.toHaveBeenCalled()
})

test('링크는 이동할 주소를 가진 링크로 렌더링한다', () => {
  render(<ButtonLink href="/sites" variant="link">사이트</ButtonLink>)
  expect(screen.getByRole('link', { name: '사이트' })).toHaveAttribute('href', '/sites')
})

test('아이콘 버튼은 접근 가능한 이름을 제공한다', () => {
  render(<Button iconOnly aria-label="검색"><span aria-hidden="true">⌕</span></Button>)
  expect(screen.getByRole('button', { name: '검색' })).toHaveClass('button--icon-only', 'button--medium')
})

test('아웃라인과 블록 옵션을 버튼과 링크에 적용한다', () => {
  render(<><Button variant="outline" block>계속</Button><ButtonLink href="/sites" variant="outline-danger" block>사이트</ButtonLink></>)
  expect(screen.getByRole('button', { name: '계속' })).toHaveClass('button--outline', 'button--block')
  const link = screen.getByRole('link', { name: '사이트' })
  expect(link).toHaveClass('button--outline-danger', 'button--block')
  expect(link).not.toHaveAttribute('block')
})
