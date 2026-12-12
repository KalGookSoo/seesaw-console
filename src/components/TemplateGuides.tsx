import { useState } from 'react'
import { Badge } from './Badge'
import { Breadcrumb } from './Breadcrumb'
import { Button } from './Button'
import { CategoryEditForm } from './CategoryEditForm'
import type { CategoryAccess } from './CategoryMenuTree'
import { categoryTypeNames } from './categoryTypes'
import { DataTable } from './DataTable'
import type { DataTableColumn } from './DataTable'
import { GuideScreen } from './GuideScreen'
import { emptyOverview, failingOverview, sampleCategories, sampleOverview, sampleSites } from './guideSamples'
import { SiteOverview } from './OperationOverview'
import { Pagination } from './Pagination'
import { PasswordChangeForm } from './PasswordChangeForm'
import { PermissionSettings } from './PermissionSettings'
import { SearchField } from './SearchField'
import { SignInForm } from './SignInForm'
import { SiteAdministrators } from './SiteAdministrators'
import { SiteList } from './SiteList'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'
import { ToastProvider } from './ToastProvider'
import { WorkspaceNavigation } from './WorkspaceNavigation'

const siteName = '대전 독서모임'
const noop = () => {}

function ScreenHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="guide-screen-heading"><div><p className="ws-eyebrow">{eyebrow}</p><h4>{title}</h4><p>{description}</p></div>{children}</div>
}

export function AuthTemplateGuide() {
  return <div className="component-guide">
    <h4>가운데 폼 하나</h4><p>로그인과 패스워드 변경이 같은 자리와 너비를 씁니다. 화면이 바뀌어도 시선이 움직이지 않습니다.</p>
    <Tabs defaultValue="sign-in">
      <TabsList aria-label="인증 화면 예시"><TabsTrigger value="sign-in">로그인</TabsTrigger><TabsTrigger value="change">패스워드 변경</TabsTrigger></TabsList>
      <TabsContent value="sign-in"><GuideScreen label="로그인 화면 구조"><div className="guide-screen-frame console-auth-page"><div className="console-auth-inner"><SignInForm onSubmit={noop} /></div></div></GuideScreen></TabsContent>
      <TabsContent value="change"><GuideScreen label="패스워드 변경 화면 구조"><div className="guide-screen-frame console-auth-page"><div className="console-auth-inner"><PasswordChangeForm onSubmit={noop} /></div></div></GuideScreen></TabsContent>
    </Tabs>
  </div>
}

export function SiteSelectionTemplateGuide() {
  return <div className="component-guide">
    <h4>상태별 사이트 선택</h4><p>목록, 불러오는 중, 빈 상태와 오류가 모두 같은 틀 안에서 바뀝니다.</p>
    <Tabs defaultValue="list">
      <TabsList aria-label="사이트 선택 화면 상태"><TabsTrigger value="list">목록</TabsTrigger><TabsTrigger value="loading">불러오는 중</TabsTrigger><TabsTrigger value="empty">사이트 없음</TabsTrigger><TabsTrigger value="error">오류</TabsTrigger></TabsList>
      <TabsContent value="list"><GuideScreen label="사이트 목록 상태"><SiteList variant="assigned" sites={sampleSites} onSelect={noop} /></GuideScreen></TabsContent>
      <TabsContent value="loading"><GuideScreen label="불러오는 상태"><SiteList variant="assigned" sites={[]} loading onSelect={noop} /></GuideScreen></TabsContent>
      <TabsContent value="empty"><GuideScreen label="사이트가 없는 상태"><SiteList variant="assigned" sites={[]} onSelect={noop} /></GuideScreen></TabsContent>
      <TabsContent value="error"><GuideScreen label="오류 상태"><SiteList variant="assigned" sites={[]} error="연결 상태를 확인해 주세요." onRetry={noop} onSelect={noop} /></GuideScreen></TabsContent>
    </Tabs>
  </div>
}

export function ManagementTemplateGuide() {
  const areas = <div className="guide-slots"><div>브레드크럼</div><div>제목과 주요 작업</div><div className="guide-slot--main">본문</div><div>안내와 결과 메시지</div></div>
  return <div className="component-guide">
    <h4>메뉴와 본문</h4><p>넓은 화면에는 왼쪽에 메뉴를 고정하고, 좁은 화면에서는 메뉴 버튼으로 접습니다. 본문은 네 영역을 위에서 아래로 쌓습니다.</p>
    <Tabs defaultValue="global">
      <TabsList aria-label="워크스페이스 공통 화면 예시"><TabsTrigger value="global">전역 관리</TabsTrigger><TabsTrigger value="site">사이트 관리</TabsTrigger></TabsList>
      <TabsContent value="global"><GuideScreen label="전역 관리 화면 구조"><WorkspaceNavigation scope="global" active="dashboard" onNavigate={noop}>{areas}</WorkspaceNavigation></GuideScreen></TabsContent>
      <TabsContent value="site"><GuideScreen label="사이트 관리 화면 구조"><WorkspaceNavigation scope="site" siteName={siteName} active="dashboard" onNavigate={noop}>{areas}</WorkspaceNavigation></GuideScreen></TabsContent>
    </Tabs>
  </div>
}

type Member = { id: string; name: string; role: '관리자' | '스태프' | '회원'; joined: string }
const members: readonly Member[] = [
  { id: 'haru', name: '한하루', role: '관리자', joined: '2026-03-02' }, { id: 'min', name: '김민서', role: '스태프', joined: '2026-04-18' },
  { id: 'sora', name: '이소라', role: '회원', joined: '2026-06-07' }, { id: 'dana', name: '박다나', role: '회원', joined: '2026-08-21' },
  { id: 'yoon', name: '윤서준', role: '회원', joined: '2026-09-30' }, { id: 'jiwoo', name: '정지우', role: '회원', joined: '2026-11-14' },
]
const memberColumns: readonly DataTableColumn<Member>[] = [
  { key: 'name', label: '이름', render: (row) => <strong className="data-table-primary">{row.name}</strong> },
  { key: 'role', label: '역할', render: (row) => <Badge variant={row.role === '회원' ? 'neutral' : 'primary'}>{row.role}</Badge> },
  { key: 'joined', label: '가입일', render: (row) => <time dateTime={row.joined}>{row.joined}</time> },
]
const pageSize = 4

export function ListManagementTemplateGuide() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const rows = members.filter((member) => member.name.includes(query.trim()))
  return <div className="component-guide">
    <h4>검색, 표, 페이지 이동</h4><p>회원 관리처럼 여러 항목을 찾고 고르는 화면에 사용합니다. 회원은 모두 가상의 인물입니다.</p>
    <GuideScreen label="목록 관리 화면 예시"><WorkspaceNavigation scope="site" siteName={siteName} active="members" onNavigate={noop}>
      <ScreenHeading eyebrow="MEMBERS" title="회원 관리" description="가입한 회원과 역할을 확인합니다." />
      <div className="data-table-demo">
        <div className="data-table-toolbar"><SearchField label="회원 검색" placeholder="이름 검색" onSearch={(value) => { setQuery(value); setPage(1) }} /></div>
        <div className="data-table-summary"><span role="status">전체 <strong>{rows.length}</strong>명</span></div>
        <DataTable caption="회원 목록" columns={memberColumns} rows={rows.slice((page - 1) * pageSize, page * pageSize)} getRowKey={(row) => row.id} emptyTitle="검색 결과가 없습니다." emptyDescription="다른 이름으로 다시 찾아보세요." />
        <div className="data-table-footer"><span>페이지당 {pageSize}명</span><Pagination page={page} totalPages={Math.ceil(rows.length / pageSize)} onPageChange={setPage} label="회원 목록 페이지 탐색" /></div>
      </div>
    </WorkspaceNavigation></GuideScreen>
  </div>
}

export function DetailEditTemplateGuide() {
  const [category, setCategory] = useState(sampleCategories[1].children[0])
  const [editing, setEditing] = useState(false)
  return <ToastProvider><div className="component-guide">
    <h4>보기에서 편집으로</h4><p>먼저 현재 값을 보여 주고, 수정을 누르면 같은 자리에서 폼으로 바뀝니다. 저장하거나 취소하면 상세로 돌아옵니다.</p>
    <GuideScreen label="상세·편집 화면 예시"><WorkspaceNavigation scope="site" siteName={siteName} active="categories" onNavigate={noop}>
      <Breadcrumb items={[{ label: '카테고리 관리', to: '/workspace' }]} current={category.name} label="카테고리 경로" />
      <ScreenHeading eyebrow="CATEGORY" title={category.name} description={`${categoryTypeNames[category.type]} 유형의 카테고리입니다.`}>{!editing && <Button size="small" onClick={() => setEditing(true)}>수정</Button>}</ScreenHeading>
      <section className="guide-screen-card" aria-label={editing ? '카테고리 수정' : '카테고리 정보'}>
        {editing ? <CategoryEditForm category={category} onCancel={() => setEditing(false)} onSave={async (draft) => { setCategory(draft); setEditing(false) }} />
          : <dl>{[['설명', category.description || '미등록'], ['카테고리 노출', category.exposed ? '표시' : '숨김'], ['사이트 메인 노출', category.siteExposed ? '표시' : '숨김'], ['정렬 순서', String(category.sequence)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      </section>
    </WorkspaceNavigation></GuideScreen>
  </div></ToastProvider>
}

export function DashboardTemplateGuide() {
  const screen = (label: string, load: typeof sampleOverview) => <GuideScreen label={label}><WorkspaceNavigation scope="site" siteName={siteName} active="dashboard" onNavigate={noop}><ScreenHeading eyebrow="SITE DASHBOARD" title={siteName} description="오늘 확인할 내용을 모았습니다." /><SiteOverview siteId="reading" load={load} /></WorkspaceNavigation></GuideScreen>
  return <div className="component-guide">
    <h4>숫자 다음에 할 일</h4><p>위에는 현황 숫자를, 아래에는 바로 확인할 문의와 신고를 둡니다.</p>
    <Tabs defaultValue="ready">
      <TabsList aria-label="대시보드 화면 상태"><TabsTrigger value="ready">기본</TabsTrigger><TabsTrigger value="empty">새 사이트</TabsTrigger><TabsTrigger value="failed">불러오기 실패</TabsTrigger></TabsList>
      <TabsContent value="ready">{screen('대시보드 기본 상태', sampleOverview)}</TabsContent>
      <TabsContent value="empty">{screen('새 사이트의 대시보드', emptyOverview)}</TabsContent>
      <TabsContent value="failed">{screen('불러오지 못한 대시보드', failingOverview)}</TabsContent>
    </Tabs>
  </div>
}

export function SettingsPermissionsTemplateGuide() {
  const [access, setAccess] = useState<CategoryAccess>({ userRead: true, userCreate: false, anonymousRead: true })
  return <div className="component-guide">
    <h4>사람과 권한을 나누어 관리</h4><p>누가 운영하는지와 누가 글을 볼 수 있는지를 탭으로 구분합니다. 바꾼 값은 이 화면에만 남습니다.</p>
    <GuideScreen label="설정·권한 관리 화면 예시"><WorkspaceNavigation scope="site" siteName={siteName} active="members" onNavigate={noop}>
      <ScreenHeading eyebrow="SETTINGS" title="운영 설정" description="운영진과 카테고리 접근 권한을 관리합니다." />
      <Tabs defaultValue="administrators">
        <TabsList aria-label="운영 설정 메뉴"><TabsTrigger value="administrators">관리자</TabsTrigger><TabsTrigger value="access">접근 권한</TabsTrigger></TabsList>
        <TabsContent value="administrators"><SiteAdministrators site={{ id: 'reading', name: siteName, domain: 'reading.example.com' }} administrators={[{ id: 'a1', name: '한하루', username: 'haru' }, { id: 'a2', name: '김민서', username: 'min' }]} /></TabsContent>
        <TabsContent value="access" className="guide-screen-panel"><PermissionSettings categoryName="공지사항" value={access} onSave={setAccess} /></TabsContent>
      </Tabs>
    </WorkspaceNavigation></GuideScreen>
  </div>
}
