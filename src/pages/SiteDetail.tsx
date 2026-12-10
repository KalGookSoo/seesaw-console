import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from '../components/Button'
import { Badge } from '../components/Badge'
import { Alert } from '../components/Alert'
import { parseSiteTags } from '../utils/siteTags'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from '../components/Modal'
import { useToast } from '../components/ToastContext'

type Site = { profileImage?: { id: string } | null; backgroundImage?: { id: string } | null; name: string; domainName: string; description: string | null; intro: string | null; content: string | null; tags: string | null; contactNumber: string | null; address: { value: string | null; zipcode: string | null } | null; searchEngineExposed: boolean; imageExposed: boolean; themeColor: string; backgroundColor: string }
type Members = { totalElements: number; members: { userId: string; name: string | null; email: string | null; roles: string[] }[] }
const roles: Record<string, string> = { ROLE_USER: '일반 회원', ROLE_MANAGER: '관리자', ROLE_STAFF: '스태프' }
function SiteImage({ label, image }: { label: string; image?: { id: string } | null }) {
  const [failed, setFailed] = useState(false)
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000/seesaw-api'
  return <div className="site-detail-image"><strong>{label}</strong>{!image ? <p>등록된 이미지가 없습니다.</p> : failed ? <p role="alert">이미지를 불러오지 못했습니다.</p> : <img src={`${base}/api/attachments/${encodeURIComponent(image.id)}`} alt={`${label} 미리보기`} onError={() => setFailed(true)} />}</div>
}
export function SiteDetail({ siteId }: { siteId: string }) {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [site, setSite] = useState<Site | null>(null)
  const [members, setMembers] = useState<Members | null>(null)
  const [error, setError] = useState('')
  const [memberError, setMemberError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { showToast } = useToast()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<{ message: string; notEmpty?: boolean } | null>(null)
  async function deleteSite() {
    setDeleting(true); setDeleteError(null)
    try {
      const response = await request(`/sites/${encodeURIComponent(siteId)}`, { method: 'DELETE' })
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (response.ok) { setDeleteOpen(false); showToast({ variant: 'success', title: '사이트를 삭제했습니다.' }); navigate('/workspace/sites', { replace: true }); return }
      setDeleteError(response.status === 409 ? { message: '카테고리가 남아 있어 사이트를 삭제할 수 없습니다. 카테고리를 먼저 삭제해 주세요.', notEmpty: true } : response.status === 403 ? { message: '사이트를 삭제할 권한이 없습니다.' } : response.status === 404 ? { message: '이미 삭제되었거나 찾을 수 없는 사이트입니다.' } : { message: '사이트를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.' })
    } catch { setDeleteError({ message: '서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.' }) } finally { setDeleting(false) }
  }
  useEffect(() => {
    let active = true
    async function load() {
      setSite(null); setMembers(null); setError(''); setMemberError('')
      try {
        const response = await request(`/sites/${encodeURIComponent(siteId)}/details`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 404 ? '사이트를 찾을 수 없습니다.' : response.status === 403 ? '사이트 정보를 조회할 권한이 없습니다.' : '사이트 정보를 불러오지 못했습니다.'); return }
        const data = await response.json() as Site
        if (!active) return
        setSite(data)
        try {
          const memberResponse = await request(`/members?${new URLSearchParams({ siteId, page: '0', size: '5' })}`)
          if (!active) return
          if (!memberResponse.ok) { setMemberError('연결된 회원을 불러오지 못했습니다.'); return }
          const memberData = await memberResponse.json() as Members
          if (active) setMembers(memberData)
        } catch { if (active) setMemberError('연결된 회원을 불러오지 못했습니다.') }
      } catch { if (active) setError('서버에 연결하지 못했습니다. 연결 상태를 확인해 주세요.') }
    }
    void load()
    return () => { active = false }
  }, [siteId, attempt, navigate, setUser])
  return <div className="account-detail site-detail">
    <div className="ws-breadcrumb">전역 관리 <span>/</span> <Link to="/workspace/sites">사이트 관리</Link> <span>/</span> 사이트 상세</div>
    {error ? <section className="account-detail-state" role="alert"><h2>사이트 정보를 확인할 수 없습니다</h2><p>{error}</p><div><Button size="small" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button><Link className="button button--small button--secondary" to="/workspace/sites">목록으로</Link></div></section> : !site ? <p role="status">사이트 정보를 불러오는 중입니다.</p> : <>
      <div className="account-detail-header"><div><p className="ws-eyebrow">SITE DETAIL</p><h2>{site.name}</h2><p>{site.domainName}</p></div></div>
      <Tabs defaultValue="profile" className="account-detail-tabs"><TabsList aria-label="사이트 상세 메뉴"><TabsTrigger value="profile">사이트 정보</TabsTrigger><TabsTrigger value="settings">디자인 및 공개</TabsTrigger><TabsTrigger value="members">연결된 회원</TabsTrigger></TabsList>
        <TabsContent value="profile" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITE PROFILE</p><h3>사이트 정보</h3><p>사이트의 기본 정보와 소개를 확인합니다.</p></div></div><dl>{[['설명', site.description], ['소개글', site.intro], ['본문', site.content], ['연락처', site.contactNumber], ['주소', [site.address?.value, site.address?.zipcode].filter(Boolean).join(' · ')]].map(([label, value]) => <div key={label} className={label === '본문' ? 'site-detail-field--wide' : undefined}><dt>{label}</dt><dd className="site-detail-text">{value || '미등록'}</dd></div>)}<div className="site-detail-field--wide"><dt>태그</dt><dd className="site-detail-tags">{parseSiteTags(site.tags).length ? parseSiteTags(site.tags).map((tag, index) => <Badge key={`${tag}-${index}`}>#{tag}</Badge>) : '미등록'}</dd></div></dl></section></TabsContent>
        <TabsContent value="settings" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">APPEARANCE & VISIBILITY</p><h3>디자인 및 공개 설정</h3><p>사이트 색상과 콘텐츠 공개 설정을 확인합니다.</p></div></div><dl>{[['검색 엔진 노출', site.searchEngineExposed], ['이미지 노출', site.imageExposed]].map(([label, enabled]) => <div key={String(label)}><dt>{label}</dt><dd><Badge variant={enabled ? 'success' : 'neutral'} dot>{enabled ? '허용' : '허용 안 함'}</Badge></dd></div>)}{[['테마 색상', site.themeColor], ['배경 색상', site.backgroundColor]].map(([label, color]) => <div key={label}><dt>{label}</dt><dd><span className="site-detail-color"><span className="site-detail-swatch" style={{ backgroundColor: color || 'transparent' }} aria-hidden="true" />{color || '미등록'}</span></dd></div>)}</dl><div className="site-detail-images"><SiteImage key={site.profileImage?.id ?? 'profile'} label="프로필 이미지" image={site.profileImage} /><SiteImage key={site.backgroundImage?.id ?? 'background'} label="배경 이미지" image={site.backgroundImage} /></div></section></TabsContent>
        <TabsContent value="members" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITE MEMBERS</p><h3>연결된 회원</h3><p>사이트에 가입한 회원과 역할을 확인합니다.</p></div></div>{memberError ? <Alert className="site-detail-member-state" variant="danger" title="회원 조회 실패" role="alert" action={<Button size="small" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{memberError}</Alert> : !members ? <p role="status">회원을 불러오는 중입니다.</p> : <div className="site-detail-members"><div className="site-detail-members-heading"><strong>전체 {members.totalElements}명</strong><Link to={`/workspace/sites/${siteId}/members`}>전체 회원 보기 →</Link></div>{members.members.length ? members.members.map((member) => <div className="site-detail-member" key={member.userId}><span className="site-detail-member-avatar" aria-hidden="true">{Array.from(member.name || member.email || '?')[0].toUpperCase()}</span><div className="site-detail-member-info"><strong>{member.name || member.email || '이름 미등록'}</strong>{member.name && member.email && <span>{member.email}</span>}</div><div className="site-detail-tags">{member.roles.map((role) => <Badge key={role} variant={role === 'ROLE_USER' ? 'neutral' : 'primary'}>{roles[role] || role}</Badge>)}</div></div>) : <p className="site-detail-member-state">가입한 회원이 없습니다.</p>}</div>}</section></TabsContent>
      </Tabs><div className="workspace-page-actions"><Link className="button button--small button--secondary" to="/workspace/sites">목록으로</Link><div className="workspace-page-actions-primary"><Button size="small" variant="danger" onClick={() => { setDeleteError(null); setDeleteOpen(true) }}>사이트 삭제</Button><Link className="button button--small button--secondary" to={`/workspace/sites/${siteId}`}>사이트 워크스페이스</Link><Link className="button button--small button--primary" to={`/workspace/site-details/${siteId}/edit`}>정보 수정</Link></div></div>
      <Modal open={deleteOpen} onOpenChange={(open) => { if (!deleting) setDeleteOpen(open) }}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>{site.name} 사이트를 삭제합니다. 삭제한 사이트는 되돌릴 수 없으며, 카테고리가 남아 있으면 삭제되지 않습니다.</ModalDescription>{deleteError && <div className="modal-body"><Alert variant="danger" title="사이트를 삭제하지 못했습니다" role="alert" action={deleteError.notEmpty ? <Link className="button button--small button--secondary" to={`/workspace/sites/${siteId}/categories`}>카테고리 관리로</Link> : undefined}>{deleteError.message}</Alert></div>}<div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small" disabled={deleting}>취소</Button></ModalClose><Button variant="danger" size="small" disabled={deleting} onClick={() => void deleteSite()}>{deleting ? '삭제 중' : '삭제 확인'}</Button></div></ModalContent></Modal>
    </>}
  </div>
}
