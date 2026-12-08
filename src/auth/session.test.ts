import { afterEach, expect, test, vi } from 'vitest'
import { createSiteRequest } from './session'

afterEach(() => vi.unstubAllGlobals())
test('사이트 생성이 401이면 백오피스 토큰을 갱신한 뒤 다시 요청한다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce({ status: 401 }).mockResolvedValueOnce({ ok: true, status: 200 }).mockResolvedValueOnce({ ok: true, status: 200 })
  vi.stubGlobal('fetch', fetchMock)
  const body = new FormData()
  await createSiteRequest(body)
  expect(fetchMock).toHaveBeenCalledTimes(3)
  expect(fetchMock.mock.calls[0][0]).toContain('/api/backoffice/sites')
  expect(fetchMock.mock.calls[1][0]).toContain('/api/backoffice/token/refresh')
  expect(fetchMock.mock.calls[2][1].body).toBe(body)
})
test('네트워크 오류에는 생성 요청을 재시도하지 않는다', async () => {
  const fetchMock = vi.fn().mockRejectedValue(new TypeError('network error'))
  vi.stubGlobal('fetch', fetchMock)
  await expect(createSiteRequest(new FormData())).rejects.toThrow('network error')
  expect(fetchMock).toHaveBeenCalledTimes(1)
})
test('토큰 갱신이 거부되면 생성 요청을 재시도하지 않는다', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce({ status: 401 }).mockResolvedValueOnce({ ok: false, status: 401 })
  vi.stubGlobal('fetch', fetchMock)
  expect((await createSiteRequest(new FormData())).status).toBe(401)
  expect(fetchMock).toHaveBeenCalledTimes(2)
})
