import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from '../components/Button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/Tabs'

type Site = { name: string; domainName: string; description: string | null; intro: string | null; content: string | null; tags: string | null; contactNumber: string | null; address: { value: string | null; zipcode: string | null } | null; searchEngineExposed: boolean; imageExposed: boolean; themeColor: string; backgroundColor: string }
type Members = { totalElements: number; members: { userId: string; name: string | null; email: string | null; roles: string[] }[] }
const roles: Record<string, string> = { ROLE_USER: '일반 회원', ROLE_MANAGER: '관리자', ROLE_STAFF: '스태프' }
export function SiteDetail({ siteId }: { siteId: string }) {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [site, setSite] = useState<Site | null>(null)
  const [members, setMembers] = useState<Members | null>(null)
  const [error, setError] = useState('')
  const [memberError, setMemberError] = useState('')
  const [attempt, setAttempt] = useState(0)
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
      <div className="account-detail-header"><div><p className="ws-eyebrow">SITE DETAIL</p><h2>{site.name}</h2><p>{site.domainName}</p></div><Link className="button button--small button--secondary" to={`/workspace/sites/${siteId}`}>사이트 워크스페이스 →</Link></div>
      <Tabs defaultValue="profile" className="account-detail-tabs"><TabsList aria-label="사이트 상세 메뉴"><TabsTrigger value="profile">사이트 정보</TabsTrigger><TabsTrigger value="settings">디자인 및 공개</TabsTrigger><TabsTrigger value="members">연결된 회원</TabsTrigger></TabsList>
        <TabsContent value="profile" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITE PROFILE</p><h3>사이트 정보</h3><p>사이트의 기본 정보와 소개를 확인합니다.</p></div></div><dl>{[['설명', site.description], ['소개글', site.intro], ['본문', site.content], ['태그', site.tags], ['연락처', site.contactNumber], ['주소', [site.address?.value, site.address?.zipcode].filter(Boolean).join(' · ')]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="site-detail-text">{value || '미등록'}</dd></div>)}</dl></section></TabsContent>
        <TabsContent value="settings" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">APPEARANCE & VISIBILITY</p><h3>디자인 및 공개 설정</h3><p>사이트 색상과 콘텐츠 공개 설정을 확인합니다.</p></div></div><dl>{[['검색 엔진 노출', site.searchEngineExposed ? '허용' : '허용 안 함'], ['이미지 노출', site.imageExposed ? '허용' : '허용 안 함'], ['테마 색상', site.themeColor], ['배경 색상', site.backgroundColor]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '미등록'}</dd></div>)}</dl></section></TabsContent>
        <TabsContent value="members" className="account-detail-panel"><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">SITE MEMBERS</p><h3>연결된 회원</h3><p>사이트에 가입한 회원과 역할을 확인합니다.</p></div></div>{memberError ? <div className="site-detail-member-state" role="alert"><p>{memberError}</p><Button size="small" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button></div> : !members ? <p role="status">회원을 불러오는 중입니다.</p> : <div className="site-detail-members"><div className="site-detail-members-heading"><strong>전체 {members.totalElements}명</strong><Link to={`/workspace/sites/${siteId}/members`}>전체 회원 보기 →</Link></div>{members.members.length ? members.members.map((member) => <div className="site-detail-member" key={member.userId}><strong>{member.name || member.email || '이름 미등록'}</strong><p>{member.roles.map((role) => roles[role] || role).join(' · ')}</p></div>) : <p className="site-detail-member-state">가입한 회원이 없습니다.</p>}</div>}</section></TabsContent>
      </Tabs><Link className="button button--secondary button--medium account-detail-back" to="/workspace/sites">목록으로</Link>
    </>}
  </div>
}
