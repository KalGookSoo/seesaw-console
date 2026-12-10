import { request } from '../auth/session'
import type { UploadedImage } from './editor/ImageUploadModal'

const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'

export type StaticPageStatus = 'DRAFT' | 'PUBLISHED'
export type StaticPageSummary = { id: string; slug: string; title: string; status: StaticPageStatus; publishedAt: string | null; lastModifiedDate: string | null }
export type StaticPage = StaticPageSummary & { siteId: string; draftJson: string | null; publishedJson: string | null; publishedHtml: string | null; publishedBy: string | null; metaDescription: string | null; ogImageUrl: string | null; version: number }
export type StaticPageSettings = { slug: string; title: string; metaDescription: string | null; ogImageUrl: string | null }

/** 401이면 로그인이 풀린 것이다. 화면은 이 오류를 받아 sign-in으로 보낸다. */
export class UnauthorizedError extends Error {
  constructor() { super('다시 로그인해 주세요.') }
}

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

const statusMessages: Record<number, string> = {
  400: '입력한 내용을 확인해 주세요.',
  403: '이 사이트의 페이지를 관리할 권한이 없습니다.',
  404: '페이지를 찾을 수 없습니다.',
  409: '이미 사용 중인 페이지 주소입니다. 다른 주소를 입력해 주세요.',
  422: '입력한 내용을 확인해 주세요.',
}

async function call(path: string, init: RequestInit = {}, action = '요청을 처리'): Promise<Response> {
  let response: Response
  try {
    response = await request(path, init)
    if (response.status === 401) {
      const refresh = await request('/token/refresh', { method: 'POST' })
      if (!refresh.ok) throw new UnauthorizedError()
      response = await request(path, init)
    }
  } catch (cause) {
    if (cause instanceof UnauthorizedError) throw cause
    throw new Error(cause instanceof Error && cause.name === 'TimeoutError' ? `요청 시간이 초과되었습니다. ${action}했는지 확인한 후 다시 시도해 주세요.` : '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.', { cause })
  }
  if (response.status === 401) throw new UnauthorizedError()
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null
    throw new ApiError(response.status, statusMessages[response.status] ?? body?.message ?? `서버에서 ${action}하지 못했습니다. 잠시 후 다시 시도해 주세요.`)
  }
  return response
}

const json = (method: string, body: unknown): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const pages = (siteId: string) => `/sites/${encodeURIComponent(siteId)}/static-pages`

export async function listStaticPages(siteId: string) {
  const response = await call(pages(siteId), {}, '목록을 조회')
  return (await response.json() as { staticPages: StaticPageSummary[] }).staticPages
}

export async function getStaticPage(siteId: string, pageId: string) {
  return await (await call(`${pages(siteId)}/${encodeURIComponent(pageId)}`, {}, '페이지를 조회')).json() as StaticPage
}

export async function createStaticPage(siteId: string, body: { slug: string; title: string; draftJson: string }) {
  return await (await call(pages(siteId), json('POST', body), '페이지를 생성')).json() as StaticPage
}

export async function updateStaticPage(siteId: string, pageId: string, body: StaticPageSettings) {
  return await (await call(`${pages(siteId)}/${encodeURIComponent(pageId)}`, json('PUT', body), '설정을 저장')).json() as StaticPage
}

export async function saveStaticPageDraft(siteId: string, pageId: string, draftJson: string) {
  return await (await call(`${pages(siteId)}/${encodeURIComponent(pageId)}/draft`, json('PUT', { draftJson }), '임시저장')).json() as StaticPage
}

export async function publishStaticPage(siteId: string, pageId: string, body: { json: string; html: string }) {
  return await (await call(`${pages(siteId)}/${encodeURIComponent(pageId)}/publish`, json('POST', body), '게시')).json() as StaticPage
}

export async function unpublishStaticPage(siteId: string, pageId: string) {
  return await (await call(`${pages(siteId)}/${encodeURIComponent(pageId)}/unpublish`, { method: 'POST' }, '게시를 취소')).json() as StaticPage
}

export async function deleteStaticPage(siteId: string, pageId: string) {
  await call(`${pages(siteId)}/${encodeURIComponent(pageId)}`, { method: 'DELETE' }, '페이지를 삭제')
}

/** 업로드 진행률을 받으려고 XMLHttpRequest를 쓴다. */
export function uploadSiteImages(siteId: string, files: File[], onProgress: (percent: number) => void): Promise<UploadedImage[]> {
  const send = () => new Promise<XMLHttpRequest>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${base}/api/backoffice/sites/${encodeURIComponent(siteId)}/media`)
    xhr.withCredentials = true
    xhr.timeout = 120000
    xhr.setRequestHeader('X-Seesaw-Client', 'backoffice')
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)) }
    xhr.onload = () => resolve(xhr)
    xhr.onerror = () => reject(new Error('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.'))
    xhr.ontimeout = () => reject(new Error('업로드 시간이 초과되었습니다. 다시 시도해 주세요.'))
    const form = new FormData()
    files.forEach((file) => form.append('files', file))
    xhr.send(form)
  })
  return (async () => {
    let xhr = await send()
    if (xhr.status === 401) {
      const refresh = await request('/token/refresh', { method: 'POST' }).catch(() => null)
      if (!refresh?.ok) throw new UnauthorizedError()
      onProgress(0)
      xhr = await send()
    }
    if (xhr.status === 401) throw new UnauthorizedError()
    let body: { media?: UploadedImage[]; message?: string } | null
    try { body = JSON.parse(xhr.responseText) } catch { body = null }
    if (xhr.status < 200 || xhr.status >= 300) throw new Error(xhr.status === 400 ? body?.message ?? '올릴 수 없는 이미지입니다.' : xhr.status === 403 ? '이미지를 올릴 권한이 없습니다.' : xhr.status === 413 ? '파일이 너무 큽니다.' : '이미지를 올리지 못했습니다. 잠시 후 다시 시도해 주세요.')
    return body?.media ?? []
  })()
}
