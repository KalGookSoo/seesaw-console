import { PasswordChangeGuide } from '../components/PasswordChangeGuide'
import { PermissionSettingsGuide } from '../components/PermissionSettingsGuide'
import { CategoryMenuTreeGuide } from '../components/CategoryMenuTreeGuide'
import { ConfirmationDialogGuide } from '../components/ConfirmationDialogGuide'
import { ContentEditorGuide } from '../components/ContentEditorGuide'
import { DashboardSummaryGuide } from '../components/DashboardSummaryGuide'
import { SystemStatusGuide } from '../components/SystemStatusGuide'
import type { ComponentType } from 'react'
import { SiteAvatarGuide } from '../components/SiteAvatarGuide'
import { SiteCreateDialogGuide } from '../components/SiteCreateDialogGuide'
import { RoleManagementDialogGuide } from '../components/RoleManagementDialogGuide'
import { CategoryEditFormGuide } from '../components/CategoryEditFormGuide'
import { CategoryHomePreviewGuide } from '../components/CategoryHomePreviewGuide'
import { BusinessInquiryFormGuide } from '../components/BusinessInquiryFormGuide'
import { DashboardPageGuide, LoginPageGuide, SiteSelectionPageGuide } from '../components/PageGuides'
import { AuthTemplateGuide, DashboardTemplateGuide, DetailEditTemplateGuide, ListManagementTemplateGuide, ManagementTemplateGuide, SettingsPermissionsTemplateGuide, SiteSelectionTemplateGuide } from '../components/TemplateGuides'
import { Link, NavLink, useParams } from 'react-router'
import { Button, ButtonLink } from '../components/Button'
import { GuideIllustration } from '../components/GuideIllustration'
import { CloseButtonGuide } from '../components/CloseButtonGuide'
import { FormFieldGuide } from '../components/FormFieldGuide'
import { SearchFieldGuide } from '../components/SearchFieldGuide'
import { SearchFiltersGuide } from '../components/SearchFiltersGuide'
import { ButtonGroupGuide } from '../components/ButtonGroupGuide'
import { AlertGuide } from '../components/AlertGuide'
import { BreadcrumbGuide } from '../components/BreadcrumbGuide'
import { PaginationGuide } from '../components/PaginationGuide'
import { DataTableGuide } from '../components/DataTableGuide'
import { PopoverGuide } from '../components/PopoverGuide'
import { ToastGuide } from '../components/ToastGuide'
import { TooltipGuide } from '../components/TooltipGuide'
import { SignInFormGuide } from '../components/SignInFormGuide'
import { SiteCardGuide } from '../components/SiteCardGuide'
import { SiteListGuide } from '../components/SiteListGuide'
import { SiteFormGuide } from '../components/SiteFormGuide'
import { WorkspaceNavigationGuide } from '../components/WorkspaceNavigationGuide'
import { PasswordIssuanceGuide } from '../components/PasswordIssuanceGuide'
import { AccountSitesGuide, SiteAdministratorsGuide } from '../components/AccountRoleManagementGuide'
import { AccordionGuide } from '../components/AccordionGuide'
import { CardGuide } from '../components/CardGuide'
import { CarouselGuide } from '../components/CarouselGuide'
import { CollapseGuide } from '../components/CollapseGuide'
import { ListGroupGuide } from '../components/ListGroupGuide'
import { ModalGuide } from '../components/ModalGuide'
import { TabsGuide } from '../components/TabsGuide'
import { NavbarGuide } from '../components/NavbarGuide'
import { OffcanvasGuide } from '../components/OffcanvasGuide'
import { ScrollspyGuide } from '../components/ScrollspyGuide'
import { Breadcrumb } from '../components/Breadcrumb'
import { FormField } from '../components/FormField'
import { Input } from '../components/Input'
import { Dropdown } from '../components/Dropdown'
import { Badge } from '../components/Badge'
import { Textarea } from '../components/Textarea'
import { Switch } from '../components/Switch'
import { CircularMeter, FieldLabel, Heading, Image, Output, Progress, Separator, Spinner, Text, TextLink } from '../components/Display'

const colors = [
  ['배경', '--color-background', '#F5F6F3'],
  ['표면', '--color-surface', '#FFFFFF'],
  ['기본 글자', '--color-text', '#202722'],
  ['보조 글자', '--color-muted', '#59665C'],
  ['테두리', '--color-border', '#CBD2CA'],
  ['강조', '--color-primary', '#4F6855'],
  ['오류', '--color-error', '#A43832'],
  ['성공', '--color-success', '#306A48'],
  ['주의', '--color-warning', '#805B13'],
] as const


type Item = { slug: string; title: string; platform?: boolean }
const groups: { slug: string; title: string; description: string; items: Item[] }[] = [
  { slug: 'atoms', title: 'Atoms', description: '인터페이스를 이루는 기본 요소', items: [
    { slug: 'button', title: '버튼' }, { slug: 'input', title: '입력 요소' }, { slug: 'badge', title: '배지' }, { slug: 'status', title: '상태와 진행' }, { slug: 'content', title: '텍스트와 콘텐츠' }, { slug: 'site-avatar', title: '사이트 아바타', platform: true },
  ] },
  { slug: 'molecules', title: 'Molecules', description: '기본 요소를 조합한 기능 단위', items: [
    { slug: 'form-field', title: '입력 필드' }, { slug: 'search-field', title: '검색 필드' }, { slug: 'search-filters', title: '검색 및 정렬 조건' }, { slug: 'button-group', title: '버튼 그룹' }, { slug: 'alert', title: '알림' }, { slug: 'breadcrumb', title: '브레드크럼' }, { slug: 'pagination', title: '페이지네이션' }, { slug: 'popover', title: '팝오버' }, { slug: 'toast', title: '토스트' }, { slug: 'tooltip', title: '툴팁' },
  ] },
  { slug: 'organisms', title: 'Organisms', description: '화면의 독립적인 기능 영역', items: [
    { slug: 'login-form', title: '로그인 폼' }, { slug: 'site-card', title: '사이트 카드', platform: true }, { slug: 'site-list', title: '사이트 목록', platform: true }, { slug: 'site-form', title: '사이트 생성·수정 폼', platform: true }, { slug: 'site-create-dialog', title: '사이트 생성 대화상자', platform: true }, { slug: 'workspace-navigation', title: '워크스페이스 내비게이션', platform: true }, { slug: 'data-table', title: '데이터 테이블' }, { slug: 'account-sites', title: '계정별 연결 사이트', platform: true }, { slug: 'site-administrators', title: '사이트 관리자 현황', platform: true }, { slug: 'role-management-dialog', title: '역할 관리 대화상자', platform: true }, { slug: 'password-issuance', title: '패스워드 발급 결과', platform: true }, { slug: 'password-change', title: '패스워드 변경 폼', platform: true }, { slug: 'category-menu-tree', title: '카테고리·메뉴 트리', platform: true }, { slug: 'category-edit-form', title: '카테고리 편집 폼', platform: true }, { slug: 'category-home-preview', title: '카테고리 홈 미리보기', platform: true }, { slug: 'permission-settings', title: '권한 설정', platform: true }, { slug: 'content-editor', title: '콘텐츠 편집', platform: true }, { slug: 'dashboard-summary', title: '대시보드 요약', platform: true }, { slug: 'business-inquiry-form', title: '비즈니스 문의 폼', platform: true }, { slug: 'system-status', title: '시스템 상태', platform: true }, { slug: 'confirmation-dialog', title: '확인 대화상자' }, { slug: 'accordion', title: '아코디언' }, { slug: 'card', title: '카드' }, { slug: 'carousel', title: '캐러셀' }, { slug: 'collapse', title: '접기' }, { slug: 'list-group', title: '리스트 그룹' }, { slug: 'modal', title: '모달' }, { slug: 'tabs', title: '내비게이션과 탭' }, { slug: 'navbar', title: '내비게이션 바' }, { slug: 'offcanvas', title: '오프캔버스' }, { slug: 'scrollspy', title: '스크롤스파이' },
  ] },
  { slug: 'templates', title: 'Templates', description: '공통 화면 구조와 레이아웃', items: [{ slug: 'auth', title: '인증 화면' }, { slug: 'site-selection', title: '사이트 선택' }, { slug: 'management', title: '워크스페이스 공통 화면' }, { slug: 'list-management', title: '목록 관리 화면', platform: true }, { slug: 'detail-edit', title: '상세·편집 화면', platform: true }, { slug: 'dashboard', title: '대시보드 화면', platform: true }, { slug: 'settings-permissions', title: '설정·권한 관리 화면', platform: true }] },
  { slug: 'pages', title: 'Pages', description: '실제 사용자 흐름을 담은 화면', items: [{ slug: 'login', title: '로그인' }, { slug: 'site-selection', title: '사이트 선택' }, { slug: 'dashboard', title: '대시보드' }] },
]

/** 그룹이 달라도 같은 이름을 쓰는 항목이 있어 ‘그룹/항목’으로 찾는다. */
const previews: Record<string, ComponentType> = {
  'atoms/site-avatar': SiteAvatarGuide,
  'organisms/site-create-dialog': SiteCreateDialogGuide,
  'organisms/role-management-dialog': RoleManagementDialogGuide,
  'organisms/category-edit-form': CategoryEditFormGuide,
  'organisms/category-home-preview': CategoryHomePreviewGuide,
  'organisms/business-inquiry-form': BusinessInquiryFormGuide,
  'organisms/content-editor': ContentEditorGuide,
  'organisms/dashboard-summary': DashboardSummaryGuide,
  'organisms/system-status': SystemStatusGuide,
  'organisms/confirmation-dialog': ConfirmationDialogGuide,
  'templates/auth': AuthTemplateGuide,
  'templates/site-selection': SiteSelectionTemplateGuide,
  'templates/management': ManagementTemplateGuide,
  'templates/list-management': ListManagementTemplateGuide,
  'templates/detail-edit': DetailEditTemplateGuide,
  'templates/dashboard': DashboardTemplateGuide,
  'templates/settings-permissions': SettingsPermissionsTemplateGuide,
  'pages/login': LoginPageGuide,
  'pages/site-selection': SiteSelectionPageGuide,
  'pages/dashboard': DashboardPageGuide,
}

const usages: Record<string, string> = {
  'atoms/input': '모든 입력 요소에 라벨을 연결하고 자리표시자로 라벨을 대신하지 않습니다. 오류는 색상과 함께 문구로 알리고, 입력 목적에 맞는 타입을 지정해 모바일에서 알맞은 키보드가 열리게 합니다.',
  'atoms/badge': '짧은 상태나 분류를 표시하며 색상만으로 의미를 전달하지 않습니다. 개수 배지를 버튼에 붙일 때는 버튼의 접근 가능한 이름에도 개수를 넣습니다.',
  'atoms/status': '진행률을 알 수 있으면 막대나 원형 표시를, 알 수 없으면 스피너를 사용합니다. 무엇을 기다리는지 알 수 있도록 문구를 함께 제공합니다.',
  'atoms/content': '제목은 크기가 아니라 문서 구조에 맞춰 단계를 고릅니다. 링크는 이동할 곳이 드러나는 문구를 쓰고, 의미 있는 이미지에는 대체 텍스트를 넣습니다.',
  'molecules/search-filters': '자주 쓰는 검색어는 바로 입력하고 기간과 정렬 같은 조건은 팝오버에서 고릅니다. 적용한 조건의 개수를 표시하고 한 번에 초기화할 수 있게 합니다.',
  'atoms/site-avatar': '사이트 이름 옆에서 사이트를 빠르게 구분하는 장식입니다. 스크린리더는 읽지 않으므로 항상 사이트 이름과 함께 사용합니다.',
  'organisms/site-create-dialog': '입력할 내용이 많으면 단계를 나누고 현재 위치를 보여 줍니다. 필수 항목은 첫 단계에 모으고, 마지막 단계에서 전체 내용을 확인한 뒤 만듭니다.',
  'organisms/role-management-dialog': '부여와 회수 중 무엇이 실행되는지 버튼에 표시하고, 로그인 상태에 미치는 영향을 함께 알립니다. 바꿀 수 있는 역할과 실제 권한은 서버에서 확인합니다.',
  'organisms/category-edit-form': '카테고리 유형은 만든 뒤 바꿀 수 없으므로 유형별 쓰임을 비교해 고르게 합니다. 사이트 메인 노출을 켰을 때만 메인 순서를 입력받습니다.',
  'organisms/category-home-preview': '드래그와 화살표 버튼을 함께 제공해 키보드로도 순서를 바꿀 수 있습니다. 순서가 바뀌면 스크린리더에도 알립니다.',
  'organisms/business-inquiry-form': '답변에 필요한 정보만 받고 이용 목적을 함께 알립니다. 첨부 제한은 고르기 전에 안내하며, 보내지 못하면 입력한 내용을 그대로 두고 이유를 알려 줍니다.',
  'organisms/content-editor': '블록을 위에서 아래로 쌓아 페이지를 만듭니다. 순서 변경은 바로 저장하고 내용은 저장 버튼을 눌러야 반영합니다. 저장하지 않은 변경이 있으면 다른 블록으로 넘어가기 전에 알립니다.',
  'organisms/dashboard-summary': '먼저 볼 숫자와 최근 접수된 내용만 간추려 보여 주고 자세한 목록으로 연결합니다. 항목마다 따로 불러와 하나가 실패해도 나머지는 볼 수 있습니다.',
  'organisms/system-status': '전체 상태를 먼저 알리고 서비스별 상태를 문구와 색상으로 함께 표시합니다. 마지막 확인 시각을 보여 주며 실제 상태 확인은 사용하는 화면에서 연결합니다.',
  'organisms/confirmation-dialog': '삭제처럼 되돌리기 어려운 작업에만 사용합니다. 제목에 대상을 쓰고 설명에 결과를 알리며, 버튼에는 ‘확인’ 대신 실행할 동작을 적습니다. 처리 중에는 닫히지 않고 실패하면 이유를 안내합니다.',
  'templates/auth': '폼 하나를 화면 가운데에 두고 다른 요소는 넣지 않습니다. 오류가 나도 폼의 위치와 너비를 유지하며, 아이디가 있는지 알 수 있는 문구는 쓰지 않습니다.',
  'templates/site-selection': '사이트 이름과 내 역할을 함께 보여 줍니다. 맡은 사이트가 없거나 불러오지 못하면 같은 자리에서 이유와 다음 행동을 안내합니다.',
  'templates/management': '전역 관리와 사이트 관리 메뉴를 섞지 않습니다. 현재 위치를 메뉴에 표시하고, 화면마다 브레드크럼·제목·본문 순서를 지킵니다.',
  'templates/list-management': '검색은 표 위에, 페이지 이동은 표 아래에 둡니다. 검색하면 첫 페이지로 돌아가고 결과가 없으면 빈 표 대신 안내를 보여 줍니다.',
  'templates/detail-edit': '상세를 먼저 보여 주고 수정할 때만 폼을 엽니다. 저장 결과는 토스트로 알리고, 취소하면 바꾸던 값을 버리고 상세로 돌아갑니다.',
  'templates/dashboard': '한눈에 볼 숫자는 적게, 처리할 일은 가깝게 둡니다. 영역마다 빈 상태와 오류를 따로 보여 주어 한 곳의 문제로 화면 전체가 막히지 않게 합니다.',
  'templates/settings-permissions': '성격이 다른 설정은 탭으로 나누고 저장 전에는 바뀐 내용이 있는지 표시합니다. 화면에서 버튼을 숨기더라도 실제 권한은 서버에서 다시 확인합니다.',
  'pages/login': '확인 중에는 다시 누를 수 없게 하고, 실패하면 패스워드 입력란으로 돌아가 바로 고칠 수 있게 합니다. 패스워드 변경 권고는 건너뛸 수 있습니다.',
  'pages/site-selection': '사이트를 고르면 선택 중임을 표시하고 해당 사이트의 대시보드로 이동합니다. 사이트를 바꾸면 이전 사이트의 내용이 남지 않게 새로 불러옵니다.',
  'pages/dashboard': '자주 하는 작업으로 바로 이동할 수 있게 하고, 아래에서 플랫폼 현황과 최근 비즈니스 문의를 확인합니다.',
}

const highlights = [
  { to: '/style-guide/organisms/content-editor', title: '블록으로 만드는 페이지', description: '글, 버튼, 표와 이미지를 쌓아 소개 페이지를 만듭니다.' },
  { to: '/style-guide/pages/dashboard', title: '한눈에 보는 운영', description: '사이트와 계정, 새로 들어온 문의를 한 화면에서 확인합니다.' },
  { to: '/style-guide/templates/settings-permissions', title: '역할에 맞는 권한', description: '누가 운영하고 누가 읽고 쓸 수 있는지 나누어 정합니다.' },
]

function Overview() {
  return <>
    <section className="guide-overview-section" aria-labelledby="guide-highlights-title"><h3 id="guide-highlights-title">먼저 둘러보기</h3><div className="guide-item-list">{highlights.map((entry) => <Link className="guide-item" key={entry.to} to={entry.to}><strong>{entry.title}</strong><span>{entry.description}</span><span>직접 써 보기 <span aria-hidden="true">→</span></span></Link>)}</div></section>
    <section className="guide-overview-section" aria-labelledby="guide-groups-title"><h3 id="guide-groups-title">전체 구성</h3><div className="guide-overview"><Link className="guide-item" to="/style-guide/foundation"><GuideIllustration kind="foundation" /><strong>디자인 토큰</strong><span>색상 · 타이포그래피 · 간격 · 그리드 →</span></Link>{groups.map((entry) => <Link className="guide-item" key={entry.slug} to={`/style-guide/${entry.slug}`}><GuideIllustration kind={entry.slug} /><strong>{entry.title}</strong><span>{entry.description} →</span></Link>)}</div></section>
    <section className="guide-contact" aria-labelledby="guide-contact-title"><div><h3 id="guide-contact-title">Seesaw로 사이트를 운영하고 싶다면</h3><p>도입과 제작, 제휴에 대해 편하게 물어보세요. 확인한 뒤 이메일로 답해 드립니다.</p></div><Link className="button button--primary button--medium" to="/contact">비즈니스 문의하기</Link></section>
  </>
}

function orderedItems(items: Item[]) {
  return [...items.filter((item) => !item.platform), ...items.filter((item) => item.platform)]
}

function PlatformBadge() {
  return <span className="guide-platform-badge" title="Seesaw 플랫폼 특화 항목" aria-label="Seesaw 플랫폼 특화">S</span>
}

function Navigation() {
  return <nav aria-label="스타일 가이드 탐색"><NavLink end to="/style-guide">전체 개요</NavLink><NavLink to="/style-guide/foundation">디자인 토큰</NavLink>{groups.map((group) => <div key={group.slug}><NavLink end to={`/style-guide/${group.slug}`}>{group.title}</NavLink><div className="guide-nav-items">{orderedItems(group.items).map((item) => <NavLink key={item.slug} to={`/style-guide/${group.slug}/${item.slug}`} title={item.title}><span className="guide-nav-item-label">{item.title}</span>{item.platform && <PlatformBadge />}</NavLink>)}</div></div>)}</nav>
}

function ItemList({ group }: { group: typeof groups[number] }) {
  return <div className="guide-item-list">{orderedItems(group.items).map((item) => <Link className="guide-item" key={item.slug} to={`/style-guide/${group.slug}/${item.slug}`}><strong>{item.title} {item.platform && <PlatformBadge />}</strong><span>예시 보기 <span aria-hidden="true">→</span></span></Link>)}</div>
}

function Preview({ group, slug }: { group: string; slug: string }) {
  const Guide = previews[`${group}/${slug}`]
  if (Guide) return <Guide />
  if (slug === 'scrollspy') return <ScrollspyGuide />
  if (slug === 'offcanvas') return <OffcanvasGuide />
  if (slug === 'navbar') return <NavbarGuide />
  if (slug === 'tabs') return <TabsGuide />
  if (slug === 'modal') return <ModalGuide />
  if (slug === 'list-group') return <ListGroupGuide />
  if (slug === 'collapse') return <CollapseGuide />
  if (slug === 'carousel') return <CarouselGuide />
  if (slug === 'card') return <CardGuide />
  if (slug === 'accordion') return <AccordionGuide />
  if (slug === 'password-change') return <PasswordChangeGuide />
  if (slug === 'password-issuance') return <PasswordIssuanceGuide />
  if (slug === 'account-sites') return <AccountSitesGuide />
  if (slug === 'site-administrators') return <SiteAdministratorsGuide />
  if (slug === 'workspace-navigation') return <WorkspaceNavigationGuide />
  if (slug === 'site-form') return <SiteFormGuide />
  if (slug === 'site-list') return <SiteListGuide />
  if (slug === 'permission-settings') return <PermissionSettingsGuide />
  if (slug === 'category-menu-tree') return <CategoryMenuTreeGuide />
  if (slug === 'site-card') return <SiteCardGuide />
  if (slug === 'login-form') return <SignInFormGuide />
  if (slug === 'tooltip') return <TooltipGuide />
  if (slug === 'toast') return <ToastGuide />
  if (slug === 'popover') return <PopoverGuide />
  if (slug === 'pagination') return <PaginationGuide />
  if (slug === 'data-table') return <DataTableGuide />
  if (slug === 'breadcrumb') return <BreadcrumbGuide />
  if (slug === 'alert') return <AlertGuide />
  if (slug === 'button-group') return <ButtonGroupGuide />
  if (slug === 'search-field') return <SearchFieldGuide />
  if (slug === 'search-filters') return <SearchFiltersGuide />
  if (slug === 'form-field') return <FormFieldGuide />
  if (slug === 'button') return (<><div className="button-guide"><h4>버튼</h4><p>용도에 따라 기본, 보조, 위험 버튼을 사용합니다.</p><div className="button-guide-row"><Button>기본 버튼</Button><Button variant="secondary">보조 버튼</Button><Button variant="danger">삭제</Button><Button disabled>비활성</Button></div><h4>아웃라인 버튼</h4><div className="button-guide-row"><Button variant="outline">기본 아웃라인</Button><Button variant="outline-danger">위험 아웃라인</Button><Button variant="outline" disabled>비활성</Button></div><h4>블록 버튼</h4><p>부모 요소의 너비에 맞게 확장됩니다.</p><div className="button-guide-block"><Button block>계속하기</Button><Button variant="outline" block>취소</Button></div><h4>크기</h4><div className="button-guide-row"><Button size="small">작은 버튼</Button><Button>기본 크기</Button><Button size="large">큰 버튼</Button></div><div className="button-guide-row"><Button><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>사이트 추가</Button><Button variant="secondary">다음 <span aria-hidden="true">→</span></Button><Button variant="secondary" iconOnly aria-label="검색"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg></Button><Button variant="link">링크 스타일 동작</Button><ButtonLink href="#tokens" variant="link">디자인 토큰으로 이동</ButtonLink></div><p>키보드 Tab 키로 이동하면 포커스 상태를 확인할 수 있습니다.</p></div><CloseButtonGuide /></>)
  if (slug === 'input') return (<div className="button-guide input-guide"><h4>입력 요소</h4><p>텍스트 입력의 기본 및 상태별 표현입니다.</p><div className="input-guide-grid"><div><label htmlFor="input-default">기본 입력</label><Input id="input-default" placeholder="내용을 입력하세요" /></div><div><label htmlFor="input-password">패스워드</label><Input id="input-password" type="password" placeholder="패스워드를 입력하세요" autoComplete="new-password" /></div><FormField id="input-error" label="오류" error="입력 내용을 확인해 주세요." defaultValue="잘못된 입력" /><div><label htmlFor="input-disabled">비활성</label><Input id="input-disabled" disabled placeholder="입력할 수 없습니다" /></div><div><label htmlFor="input-readonly">읽기 전용</label><Input id="input-readonly" readOnly value="수정할 수 없는 값" /></div></div><h4 className="input-types-title">입력 타입</h4><div className="input-guide-grid">{([['search', '검색', '검색어를 입력하세요'], ['email', '이메일', 'name@example.com'], ['tel', '전화번호', '010-1234-5678'], ['url', 'URL', 'https://example.com'], ['number', '숫자', '숫자를 입력하세요'], ['date', '날짜', undefined], ['datetime-local', '날짜와 시간', undefined], ['month', '월', undefined], ['week', '주', undefined], ['time', '시간', undefined], ['file', '파일', undefined], ['color', '색상', undefined], ['range', '범위', undefined]] as const).map(([type, label, placeholder]) => <div key={type}><label htmlFor={`input-${type}`}>{label} <code>{type}</code></label><Input id={`input-${type}`} type={type} placeholder={placeholder} /></div>)}<div><label htmlFor="input-checkbox">체크박스</label><Input id="input-checkbox" type="checkbox" /></div><div><label htmlFor="input-radio">라디오</label><Input id="input-radio" type="radio" name="example-radio" /></div></div><p>텍스트와 패스워드는 위에서 확인할 수 있습니다. 날짜·시간 등은 브라우저의 기본 입력 안내를 사용합니다. hidden은 화면에 표시되지 않으며, button·submit·reset·image는 버튼 요소로 처리합니다.</p><h4 className="input-types-title">여러 줄 입력과 스위치</h4><div className="input-guide-grid"><div><label htmlFor="textarea-example">설명</label><Textarea id="textarea-example" rows={4} placeholder="설명을 입력하세요" /></div><div><label htmlFor="textarea-error">오류가 있는 설명</label><Textarea id="textarea-error" rows={4} invalid aria-describedby="textarea-error-message" defaultValue="입력 내용" /><p id="textarea-error-message" className="input-error-message">설명을 확인해 주세요.</p></div><div><label htmlFor="switch-example">알림 사용</label><Switch id="switch-example" name="notifications" defaultChecked /></div><div><label htmlFor="switch-disabled">비활성 스위치</label><Switch id="switch-disabled" disabled /></div></div><h4 className="input-types-title">드롭다운</h4><div className="input-guide-grid"><div><label htmlFor="dropdown-example">상태</label><Dropdown id="dropdown-example" options={[{ value: 'active', label: '사용 중' }, { value: 'inactive', label: '사용 안 함' }]} /></div><div><label htmlFor="dropdown-disabled">비활성</label><Dropdown id="dropdown-disabled" disabled options={[]} /></div></div></div>)
  if (slug === 'badge') return (<div className="button-guide badge-guide"><h4>배지</h4><p>색상과 함께 상태를 나타내는 텍스트를 표시합니다.</p><div className="badge-guide-row"><Badge>기본</Badge><Badge variant="primary">관리자</Badge><Badge variant="success" dot>활성</Badge><Badge variant="warning" dot>확인 필요</Badge><Badge variant="danger" dot>오류</Badge></div><h4 className="badge-position-title">위치 지정 배지</h4><p>버튼의 알림 개수를 표시합니다. 스크린리더에도 개수를 전달하도록 버튼에 설명을 지정합니다.</p><div className="badge-position-examples"><span className="badge-anchor"><Button variant="secondary" aria-label="알림, 읽지 않은 알림 5개">알림</Button><Badge variant="danger" positioned aria-hidden="true">5</Badge></span><span className="badge-anchor"><Button variant="secondary" aria-label="메시지, 읽지 않은 메시지 100개 이상">메시지</Button><Badge variant="danger" positioned aria-hidden="true">99+</Badge></span><span className="badge-anchor"><Button variant="secondary" iconOnly aria-label="알림, 새로운 알림 있음"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg></Button><Badge variant="danger" positioned className="badge--notification-dot" aria-hidden="true" /></span></div></div>)
  if (slug === 'status') return (<div className="button-guide display-guide"><h4>상태와 진행</h4><div className="display-row"><Spinner /><span>불러오는 중</span></div><div className="display-stack"><FieldLabel htmlFor="progress-example">업로드 진행</FieldLabel><Progress id="progress-example" label="업로드 진행" value={65} /><Text as="small">65% 완료</Text><div className="storage-card"><div><p className="storage-eyebrow">STORAGE OVERVIEW</p><h5>저장 공간 사용량</h5><p className="storage-description">전체 공간 중 사용하고 있는 비율입니다.</p><Output>40% 사용 중 · 60% 사용 가능</Output></div><CircularMeter label="저장 공간 사용량" value={40} /></div></div></div>)
  if (slug === 'content') return (<div className="button-guide display-guide"><h4>텍스트와 콘텐츠</h4><div className="content-examples"><section aria-labelledby="heading-examples"><h5 id="heading-examples">헤딩</h5><p>h1은 로고에만 사용하며 나머지 제목은 문서 구조에 맞게 순서대로 사용합니다.</p><div className="heading-examples">{([2, 3, 4, 5, 6] as const).map((level) => <div className="heading-example" key={level}><code>h{level}</code><span className={`heading heading--${level}`}>제목 {level}단계</span></div>)}</div><p>위 예시는 문서 제목 계층을 유지하기 위해 크기만 표시합니다.</p><Heading level={6}>실제 h6 제목 예시</Heading></section><section aria-labelledby="text-examples"><h5 id="text-examples">텍스트</h5><div className="text-examples"><Text>본문 · 읽기 쉬운 기본 문장입니다.</Text><Text as="span">span · 문장 안의 텍스트</Text><Text as="strong">strong · 중요한 내용</Text><Text as="em">em · 강조하는 내용</Text><Text as="small">small · 보조 설명</Text><Text as="code">code · ROLE_MANAGER</Text><Text as="time" dateTime="2026-12-01">time · 2026년 12월 1일</Text><Text as="mark">mark · 표시된 내용</Text><span>kbd · <Text as="kbd">Ctrl</Text> + <Text as="kbd">K</Text></span></div></section><section aria-labelledby="content-more"><h5 id="content-more">링크·이미지·구분선</h5><div className="display-stack"><TextLink href="/style-guide/foundation">디자인 토큰 보기</TextLink><Image src="/seesaw-symbol.svg" alt="Seesaw 로고 아이콘" width={80} height={80} /><Text as="small">이미지에는 용도에 맞는 대체 텍스트를 제공합니다.</Text></div><Separator /><Text as="small">위 가로선은 콘텐츠 영역을 구분합니다.</Text></section></div></div>)
  return null
}

export default function StyleGuide() {
  const { group: groupSlug, item: itemSlug } = useParams()
  const group = groups.find((entry) => entry.slug === groupSlug)
  const item = group?.items.find((entry) => entry.slug === itemSlug)
  const missing = (groupSlug && groupSlug !== 'foundation' && !group) || (itemSlug && (!group || !item)) || (groupSlug === 'foundation' && itemSlug)
  const title = missing ? '페이지를 찾을 수 없습니다' : item?.title ?? (groupSlug === 'foundation' ? '디자인 토큰' : group?.title ?? '스타일 가이드')
  const introduction = missing ? '주소가 바뀌었거나 없는 페이지입니다.' : groupSlug === 'foundation' ? '모든 화면이 함께 쓰는 색상, 글자, 간격의 기준' : group?.description ?? 'Seesaw는 사이트와 콘텐츠를 한곳에서 운영하는 CMS 플랫폼입니다. 실제 워크스페이스에서 쓰는 화면과 컴포넌트를 로그인 없이 직접 눌러 보세요. 예시에 나오는 이름과 숫자는 모두 가상입니다.'
  const breadcrumbItems = groupSlug ? [{ label: '스타일 가이드', to: '/style-guide' }, ...(group && itemSlug ? [{ label: group.title, to: `/style-guide/${group.slug}` }] : [])] : []
  return <div className="guide-layout">
    <div className="guide-body"><aside className="guide-sidebar"><p className="guide-sidebar-label">STYLE GUIDE</p><p className="guide-platform-legend"><PlatformBadge /> Seesaw 플랫폼 특화</p><details className="guide-mobile-nav"><summary>가이드 메뉴</summary><Navigation /></details><div className="guide-desktop-nav"><Navigation /></div></aside>
      <main className="guide-main"><div className="guide-intro"><Breadcrumb items={breadcrumbItems} current={title} label="스타일 가이드 경로" /><p className="guide-eyebrow">SEESAW CONSOLE / DESIGN SYSTEM</p><h2 className="guide-title">{title} {item?.platform && <PlatformBadge />}</h2>{!item && <p>{introduction}</p>}{!groupSlug && <span className="guide-theme">● &nbsp; Sage Workspace</span>}</div>
      {missing ? <Link className="text-link" to="/style-guide">스타일 가이드로 돌아가기</Link> : groupSlug === 'foundation' ? (
<section id="tokens" className="guide-section" aria-labelledby="tokens-title">
            <div className="section-heading"><div><p className="guide-eyebrow">FOUNDATION</p><h3 id="tokens-title">디자인 토큰</h3><p>일관된 화면을 만드는 기본 색상과 시각적 기준입니다.</p></div></div>
            <h4>색상 팔레트</h4><div className="color-grid">{colors.map(([name, variable, value]) => <div className="color-card" key={variable}><div className="color-swatch" style={{ backgroundColor: `var(${variable})` }} /><div className="color-info"><strong>{name}</strong><span>{value}</span><code>{variable}</code></div></div>)}</div>
            <div className="foundation-grid"><div><h4>타이포그래피</h4><p className="type-example">명확한 정보, 편안한 작업</p><p>시스템 산세리프 · 본문 1rem / 0.875rem</p></div><div><h4>간격</h4><p>0.25rem 단위를 기준으로 사용합니다.</p><div className="spacing-list">{['0.25', '0.5', '0.75', '1', '1.5', '2'].map((size) => <span key={size}>{size}rem</span>)}</div></div></div>
            <div className="foundation-grid"><div><h4>상태별 색상</h4><p>호버 · 포커스 · 비활성</p><div className="token-samples"><span className="state-hover">호버</span><span className="state-focus">포커스</span><span className="state-disabled">비활성</span></div></div><div><h4>형태와 텍스트</h4><p>모서리 0.375 / 0.5rem · 테두리 1px</p><p>그림자: 기본 / 팝오버 · 줄 높이: 1.2 / 1.5 · 굵기: 400 / 500 / 700</p></div></div>
            <div className="grid-guide" aria-labelledby="grid-title">
              <h4 id="grid-title">반응형 그리드</h4>
              <p>화면 너비에 따라 열 수와 열 사이 간격, 양쪽 여백이 바뀝니다.</p>
              <div className="grid-rules"><span>모바일 · 768px 미만 · 4열 · 간격 1rem · 여백 1.25rem</span><span>태블릿 · 768–1199px · 8열 · 간격 1.25rem · 여백 2rem</span><span>데스크톱 · 1200px 이상 · 12열 · 간격 1.5rem · 여백 3rem</span></div>
              <div className="grid-preview" aria-label="현재 화면 크기에 따른 그리드 미리보기"><div className="layout-grid">{Array.from({ length: 12 }, (_, index) => <div className="grid-column" key={index} aria-hidden="true">{index + 1}</div>)}</div></div>
              <p className="grid-preview-note">현재 화면 크기에 맞춰 표시됩니다. 최대 콘텐츠 너비는 90rem입니다.</p>
            </div>
          </section>
      ) : group && item ? <section className="guide-detail" aria-label={`${item.title} 상세`}><h3 className="guide-preview-title">{group.slug === 'templates' || group.slug === 'pages' ? '화면 예시' : '컴포넌트 예시'}</h3><Preview group={group.slug} slug={item.slug} /><div className="guide-detail-info"><h3>사용 방법</h3>{usages[`${group.slug}/${item.slug}`] ? <p>{usages[`${group.slug}/${item.slug}`]}</p> : item.slug === 'data-table' ? <p>표 제목과 열 머리글을 제공하고 정렬 상태를 안내합니다. 좁은 화면에서는 가로 스크롤을 제공하며 검색·정렬·페이지 이동과 데이터 조회는 사용하는 화면에서 처리합니다.</p> : item.slug === 'button' ? <p>아이콘으로만 표시하는 버튼은 ‘알림 닫기’처럼 대상을 알 수 있는 접근 가능한 이름을 지정합니다.</p> : item.slug === 'scrollspy' ? <p>콘텐츠와 목차를 같은 순서로 구성하고 현재 구역을 표시합니다. 스크롤 영역에 키보드로 접근할 수 있도록 하며, 목차를 선택하면 해당 영역으로 이동합니다.</p> : item.slug === 'offcanvas' ? <p>현재 화면과 관련된 탐색이나 보조 작업에 사용합니다. 제목과 설명을 제공하고 Escape와 닫기 버튼으로 닫을 수 있도록 합니다. 닫은 뒤 포커스는 열었던 버튼으로 돌아갑니다.</p> : item.slug === 'navbar' ? <p>페이지 이동에는 링크를 사용하고 현재 위치를 표시합니다. 좁은 화면에서는 메뉴 버튼의 열림 상태를 제공하고 Escape로 닫을 수 있도록 합니다.</p> : item.slug === 'tabs' ? <p>같은 화면의 콘텐츠 전환에는 탭을, 페이지 이동에는 링크를 사용합니다. 탭 목록에 이름을 지정하고 방향키로 항목을 이동할 수 있게 합니다.</p> : item.slug === 'modal' ? <p>제목과 설명을 제공하고 필요한 작업에만 사용합니다. Escape 또는 닫기 버튼으로 닫을 수 있으며 포커스는 모달 안에 유지되고 닫은 뒤 원래 버튼으로 돌아갑니다.</p> : item.slug === 'list-group' ? <p>정보는 목록으로 묶고, 이동에는 링크를, 선택에는 체크박스 등 적합한 입력 요소를 사용합니다. 항목 안에 중첩된 동작을 배치하지 않습니다.</p> : item.slug === 'collapse' ? <p>독립적인 보조 콘텐츠를 접고 펼칠 때 사용합니다. 필수 정보는 항상 노출하고, 여러 항목의 연관된 탐색에는 아코디언을 사용합니다.</p> : item.slug === 'carousel' ? <p>슬라이드는 사용자가 직접 넘깁니다. 각 캐러셀에 구별 가능한 이름을 지정하고 이미지에는 알맞은 대체 텍스트를 제공합니다.</p> : item.slug === 'card' ? <p>관련 정보를 하나의 카드로 묶고, 링크와 버튼은 각각 독립된 동작으로 제공합니다. 제목 계층과 이미지 대체 텍스트는 사용하는 화면에 맞춥니다.</p> : item.slug === 'accordion' ? <p>제목은 문서의 제목 계층에 맞추고, 필수 정보는 접힌 상태에만 숨기지 않습니다. Enter·Space로 열고 방향키로 항목 사이를 이동할 수 있습니다.</p> : item.slug === 'permission-settings' ? <p>권한별 적용 범위와 본인 글 예외를 설명합니다. 비로그인 읽기를 허용하면 일반 사용자 읽기도 허용하며, 실제 저장과 인가는 서버에서 검증합니다.</p> : item.slug === 'category-menu-tree' ? <p>사이트별 응답의 계층과 순서를 표시합니다. 노출 설정은 서로 구분하며, 실제 변경과 권한 검증은 사용하는 화면과 서버에서 처리합니다.</p> : item.slug === 'password-change' ? <p>변경 권고는 건너뛸 수 있습니다. 실제 변경과 세션 무효화는 서버 계약에 따라 처리하고 성공 후 다시 로그인합니다.</p> : item.slug === 'password-issuance' ? <p>패스워드는 안전하게 표시·복사하고, 실제 발급·인가·세션 무효화는 서버 계약과 별도로 검증합니다.</p> : item.slug === 'account-sites' ? <p>계정에 연결된 사이트와 역할을 표시합니다. 역할 부여 가능 여부는 서버에서 확인합니다.</p> : item.slug === 'site-administrators' ? <p>선택한 사이트의 관리자 현황을 표시합니다. 관리자 추가 대상과 권한은 서버에서 확인합니다.</p> : item.slug === 'workspace-navigation' ? <p>전역 관리와 선택한 사이트의 메뉴를 구분하고 현재 위치를 표시합니다. 메뉴에 보이더라도 실제 접근 권한은 서버에서 확인합니다.</p> : item.slug === 'site-form' ? <p>사이트 생성과 수정에 같은 폼을 사용합니다. 이미지는 선택 후 미리 볼 수 있으며, 실제 저장과 권한 검증은 사용하는 화면과 서버에서 처리합니다.</p> : item.slug === 'site-list' ? <p>공통 사이트 카드를 사용하고 검색·빈 상태·오류를 안내합니다. 사이트 선택과 관리 동작은 사용하는 화면에서 연결하고 권한은 서버에서 확인합니다.</p> : item.slug === 'site-card' ? <p>이름과 역할을 표시하고, 화면에서 확인한 동작만 제공합니다. 사이트 접근과 수정·삭제 권한은 서버에서 검증합니다.</p> : item.slug === 'login-form' ? <p>인증 요청과 오류 상태는 사용하는 화면에서 전달합니다. 임시 패스워드 변경과 인증 후 이동은 실제 로그인 흐름에서 처리합니다.</p> : item.slug === 'tooltip' ? <p>툴팁은 짧은 보조 설명에 사용하며 클릭이나 입력이 필요한 내용은 팝오버로 제공합니다. 필수 정보는 터치 사용자도 볼 수 있도록 별도로 표시합니다.</p> : item.slug === 'toast' ? <p>짧은 작업 결과를 표시합니다. 주의와 오류는 사용자가 닫을 때까지 유지하고, 필수 확인이 필요한 내용에는 대화상자를 사용합니다.</p> : item.slug === 'popover' ? <p>트리거의 목적과 팝오버의 이름을 명확히 지정합니다. 중요한 확인이나 긴 작업은 별도의 대화상자를 사용합니다.</p> : item.slug === 'pagination' ? <p>이전·다음 버튼을 사용하거나 바로가기 아이콘에서 페이지 번호를 입력해 이동합니다. 데이터 변경으로 전체 페이지가 줄어들 때는 부모 화면에서 현재 페이지를 유효한 범위로 조정합니다.</p> : item.slug === 'breadcrumb' ? <p>상위 페이지는 실제 이동 가능한 링크로 연결하고 현재 페이지에는 aria-current를 지정합니다. 경로의 순서는 사이트 계층을 따릅니다.</p> : item.slug === 'alert' ? <p>메시지는 구체적으로 작성하고, 긴급도에 맞는 알림 역할을 필요한 경우에만 지정합니다. 닫기 버튼에는 대상이 드러나는 이름을 제공합니다.</p> : item.slug === 'button-group' ? <p>관련 동작끼리 묶고 그룹의 목적을 접근 가능한 이름으로 설명합니다. 선택 상태를 나타내는 버튼에는 aria-pressed를 사용합니다.</p> : item.slug === 'search-field' ? <p>검색 목적을 라벨로 표시하고 Enter 키와 검색 버튼으로 실행할 수 있게 합니다.</p> : item.slug === 'form-field' ? <p>필수 여부와 오류를 텍스트로 안내합니다. 오류 필드에 포커스하면 레이아웃을 밀지 않는 팝오버가 열리고 Escape로 닫을 수 있습니다. 도움말과 오류는 입력란에 연결됩니다.</p> : null}</div></section> : group ? <ItemList group={group} /> : <Overview />}
      </main></div></div>
}
