import type { CategoryNode } from './CategoryMenuTree'
import type { StaticContentArticle } from '../pages/StaticContentArticles'

/** 스타일 가이드 예시 데이터. 서버 대신 브라우저 안에서만 응답하며 이름과 주소는 모두 가상이다. */
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const tickets = [
  { id: 't1', type: 'INQUIRY', title: '12월 모임 장소가 어디인가요?', authorName: '한하루', createdDate: '2026-12-11T10:20:00' },
  { id: 't2', type: 'REPORT', title: '광고 글이 올라왔습니다', authorName: '김민서', createdDate: '2026-12-10T18:05:00' },
  { id: 't3', type: 'INQUIRY', title: '회원 정보를 바꾸고 싶어요', authorName: '이소라', createdDate: '2026-12-09T09:12:00' },
]
const businessInquiries = [
  { id: 'b1', type: 'BUSINESS', title: '동네 서점 홈페이지 제작 문의', authorName: '작은서점', createdDate: '2026-12-11T14:00:00' },
  { id: 'b2', type: 'BUSINESS', title: '모임 앱과 콘텐츠를 연결할 수 있나요?', authorName: '박다나', createdDate: '2026-12-08T11:30:00' },
]

/** 운영 현황이 부르는 조회 경로에 예시 값으로 답한다. */
export async function sampleOverview(path: string) {
  if (path.startsWith('/sites?') || path === '/sites') return json([{}, {}, {}])
  if (path.startsWith('/accounts')) return json({ totalElements: 128 })
  if (path.startsWith('/members')) return json({ totalElements: 42 })
  return json({ content: path.startsWith('/business-inquiries') ? businessInquiries : tickets })
}
export async function emptyOverview(path: string) {
  return path === '/sites' ? json([]) : json({ totalElements: 0, content: [] })
}
export async function failingOverview() { return json({}, 503) }

const articles: StaticContentArticle[] = [
  { id: 'welcome', title: '인사말', fixedOrder: 1, content: '<h2>함께 읽는 즐거움</h2><p>대전 독서모임은 매주 한 권의 책을 함께 읽고 이야기를 나눕니다. 처음 오시는 분도 편하게 참여하실 수 있습니다.</p>' },
  { id: 'links', title: '바로가기', fixedOrder: 2, content: '<div class="ss-block ss-buttons" data-block="buttons"><a class="ss-button" href="tel:042-000-0000" data-action="tel"><span class="ss-button-icon">📞</span><span class="ss-button-label">전화</span></a><a class="ss-button" href="https://reading.example.com" data-action="url"><span class="ss-button-icon">📅</span><span class="ss-button-label">모임 일정</span></a><a class="ss-button" href="mailto:hello@example.com" data-action="email"><span class="ss-button-icon">✉️</span><span class="ss-button-label">메일</span></a></div>' },
  { id: 'hours', title: '모임 시간', fixedOrder: 3, content: '<div class="ss-block ss-table" data-block="table" data-style="header" data-zoom="false"><table><tbody><tr><th><p>요일</p></th><th><p>시간</p></th></tr><tr><td><p>수요일</p></td><td><p>오후 7:30</p></td></tr><tr><td><p>토요일</p></td><td><p>오전 10:00</p></td></tr></tbody></table></div>' },
]

/** 페이지 편집기가 쓰는 블록 조회·추가·저장·삭제·순서 변경을 메모리에서 처리한다. */
export function createSampleArticles(): typeof fetch {
  let current = articles
  let created = 0
  return async (input, init) => {
    const method = init?.method ?? 'GET'
    const id = String(input).match(/\/articles\/([^/]+)$/)?.[1]
    if (method === 'PUT') {
      const { articleIds } = JSON.parse(String(init?.body)) as { articleIds: string[] }
      current = articleIds.flatMap((articleId) => current.filter((article) => article.id === articleId))
    } else if (method === 'DELETE') current = current.filter((article) => article.id !== id)
    else if (method === 'POST') {
      const body = init?.body as FormData
      const values = { title: String(body.get('title')), content: String(body.get('content')) }
      if (id) current = current.map((article) => article.id === id ? { ...article, ...values } : article)
      else {
        const article = { id: `new-${++created}`, fixedOrder: null, ...values }
        current = [...current, article]
        return json({ article })
      }
    }
    return json({ articles: current })
  }
}

export const sampleCategories: CategoryNode[] = [
  { id: 'about', name: '소개', type: 'NONE', parentId: null, exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 0, description: '사이트 소개와 안내', url: '', children: [
    { id: 'welcome', name: '처음 오셨나요?', type: 'STATIC_CONTENT', parentId: 'about', exposed: true, siteExposed: true, siteExposedOrder: 1, sequence: 0, description: '사이트와 모임을 소개합니다.', url: '', children: [] },
    { id: 'guide', name: '이용 안내', type: 'STATIC_CONTENT', parentId: 'about', exposed: false, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: null, url: '', children: [] },
  ] },
  { id: 'community', name: '커뮤니티', type: 'NONE', parentId: null, exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: '함께 나누는 이야기', url: '', children: [
    { id: 'notice', name: '공지사항', type: 'BOARD', parentId: 'community', exposed: true, siteExposed: true, siteExposedOrder: 2, sequence: 0, description: '새로운 소식을 전합니다.', url: '', children: [] },
    { id: 'stories', name: '활동 이야기', type: 'BOARD', parentId: 'community', exposed: true, siteExposed: false, siteExposedOrder: 0, sequence: 1, description: null, url: '', children: [] },
  ] },
  { id: 'events', name: '모임 일정', type: 'SCHEDULE', parentId: null, exposed: true, siteExposed: true, siteExposedOrder: 3, sequence: 2, description: '예정된 모임을 확인합니다.', url: '', children: [] },
]

/** 사이트 생성 폼이 쓰는 분류 코드 */
export async function sampleDistributionCodes() {
  return json({ codes: [
    { id: 'community', name: 'COMMUNITY', description: '커뮤니티', children: [{ id: 'reading', name: 'READING', description: '독서 모임' }, { id: 'sports', name: 'SPORTS', description: '운동 모임' }] },
    { id: 'shop', name: 'SHOP', description: '동네 가게' },
  ] })
}

/** 운영자가 맡은 사이트 */
export const sampleSites = [
  { id: 'reading', name: '대전 독서모임', domain: 'reading.example.com', role: '사이트 관리자' },
  { id: 'archive', name: '마을 기록', domain: 'archive.example.com', role: '스태프' },
  { id: 'library', name: '작은 도서관', domain: 'library.example.com', role: '사이트 관리자' },
]
