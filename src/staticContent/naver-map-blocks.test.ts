import { afterEach, expect, test, vi } from 'vitest'
import { enhanceMapBlocks } from './naver-map-blocks'

const html = '<div class="ss-block ss-map" data-block="map" data-address="대전 서구 둔산로 100"><strong class="ss-map-name">시청</strong><p class="ss-map-address">대전 서구 둔산로 100</p></div>'
afterEach(() => { delete (window as { naver?: unknown }).naver; document.body.innerHTML = '' })

function fakeMaps(found: boolean) {
  const destroy = vi.fn()
  const geocode = vi.fn((_: { query: string }, callback: (status: unknown, response: unknown) => void) => callback('OK', { v2: { addresses: found ? [{ x: '127.38', y: '36.35' }] : [] } }))
  ;(window as { naver?: unknown }).naver = { maps: {
    LatLng: vi.fn(), Marker: vi.fn(),
    Map: vi.fn(function () { return { destroy } }),
    Service: { geocode, Status: { OK: 'OK' } },
  } }
  return { destroy, geocode }
}

test('키가 없으면 지도를 그리지 않고 텍스트를 그대로 둔다', () => {
  const root = document.createElement('div')
  root.innerHTML = html
  enhanceMapBlocks(root, undefined)
  expect(root.querySelector('.ss-map-canvas')).toBeNull()
})

test('주소를 좌표로 바꿔 지도를 그리고 정리하면 지운다', async () => {
  const { destroy, geocode } = fakeMaps(true)
  const root = document.createElement('div')
  root.innerHTML = html
  const cleanup = enhanceMapBlocks(root, 'key')
  await vi.waitFor(() => expect(root.querySelector('.ss-map-canvas')).not.toBeNull())
  expect(geocode.mock.calls[0][0]).toEqual({ query: '대전 서구 둔산로 100' })
  expect(root.querySelector('.ss-map-canvas')).toHaveAttribute('aria-label', '시청 지도')
  cleanup()
  expect(destroy).toHaveBeenCalled()
  expect(root.querySelector('.ss-map-canvas')).toBeNull()
})

test('주소를 찾지 못하면 텍스트만 남긴다', async () => {
  const { geocode } = fakeMaps(false)
  const root = document.createElement('div')
  root.innerHTML = html
  enhanceMapBlocks(root, 'key')
  await vi.waitFor(() => expect(geocode).toHaveBeenCalled())
  expect(root.querySelector('.ss-map-canvas')).toBeNull()
  expect(root.textContent).toContain('대전 서구 둔산로 100')
})
