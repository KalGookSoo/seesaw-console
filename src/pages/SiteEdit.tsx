import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { request, useSession } from '../auth/session'
import { Button } from '../components/Button'
import { FormField } from '../components/FormField'
import { Switch } from '../components/Switch'
import { Textarea } from '../components/Textarea'
import { Alert } from '../components/Alert'

type Site = { name: string; domainName: string; description: string | null; distributionCode: string | null; intro: string | null; content: string | null; tags: string | null; contactNumber: string | null; address: { value: string | null; zipcode: string | null } | null; searchEngineExposed: boolean; imageExposed: boolean; themeColor: string; backgroundColor: string }
export function SiteEdit({ siteId }: { siteId: string }) {
  const { setUser } = useSession()
  const navigate = useNavigate()
  const [site, setSite] = useState<Site | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const response = await request(`/sites/${encodeURIComponent(siteId)}/details`)
        if (!active) return
        if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
        if (!response.ok) { setError(response.status === 403 ? '사이트를 수정할 권한이 없습니다.' : response.status === 404 ? '사이트를 찾을 수 없습니다.' : '사이트 정보를 불러오지 못했습니다.'); return }
        const data = await response.json() as Site
        if (active) { setSite(data); setError('') }
      } catch { if (active) setError('서버에 연결하지 못했습니다.') }
    }
    void load(); return () => { active = false }
  }, [siteId, attempt, setUser, navigate])
  async function save(form: HTMLFormElement) {
    if (!site || saving) return
    const data = new FormData(form)
    data.set('searchEngineExposed', data.has('searchEngineExposed') ? 'true' : 'false')
    data.set('imageExposed', data.has('imageExposed') ? 'true' : 'false')
    if (site.distributionCode) data.set('distributionCode', site.distributionCode)
    const domain = String(data.get('domainName') || '').trim().toLowerCase()
    if (!String(data.get('name') || '').trim() || !/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(domain)) { setError('사이트 이름과 도메인 형식을 확인해 주세요.'); return }
    data.set('domainName', domain)
    if (domain !== site.domainName.toLowerCase() && !window.confirm('도메인을 변경하면 사이트 연결에 영향을 줄 수 있습니다. 변경하시겠습니까?')) return
    setSaving(true); setError('')
    try {
      const response = await request(`/sites/${encodeURIComponent(siteId)}`, { method: 'POST', body: data })
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!response.ok) { setError(response.status === 409 ? '이미 등록된 도메인입니다.' : response.status === 403 ? '사이트를 수정할 권한이 없습니다.' : response.status === 400 || response.status === 422 ? '입력한 사이트 정보를 확인해 주세요.' : '사이트 정보를 저장하지 못했습니다.'); return }
      navigate(`/workspace/site-details/${siteId}`, { replace: true })
    } catch { setError('저장 결과를 확인하지 못했습니다. 사이트 정보를 확인해 주세요.') }
    finally { setSaving(false) }
  }
  return <div className="account-detail"><div className="ws-breadcrumb"><Link to={`/workspace/site-details/${siteId}`}>사이트 상세</Link> <span>/</span> 정보 수정</div>{!site ? error ? <Alert title="사이트 정보를 확인할 수 없습니다" variant="danger" action={<Button size="small" variant="secondary" onClick={() => setAttempt((value) => value + 1)}>다시 시도</Button>}>{error}</Alert> : <p role="status">사이트 정보를 불러오는 중입니다.</p> : <><div className="account-detail-header"><div><p className="ws-eyebrow">EDIT SITE</p><h2>사이트 정보 수정</h2><p>{site.name}의 정보를 관리합니다.</p></div></div><form className="site-edit-page" onSubmit={(event) => { event.preventDefault(); void save(event.currentTarget) }}><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">BASIC INFORMATION</p><h3>기본 정보</h3></div></div><div className="site-edit-page-fields"><FormField name="name" label="사이트 이름" defaultValue={site.name} required maxLength={255} /><FormField name="domainName" label="도메인" defaultValue={site.domainName} required maxLength={253} /><FormField name="description" label="설명" defaultValue={site.description ?? ''} /><FormField name="tags" label="태그" defaultValue={site.tags ?? ''} hint="# 또는 쉼표로 구분합니다." /><FormField name="contactNumber" label="연락처" defaultValue={site.contactNumber ?? ''} /><FormField name="address.zipcode" label="우편번호" defaultValue={site.address?.zipcode ?? ''} /><FormField name="address.value" label="주소" defaultValue={site.address?.value ?? ''} /><label className="site-create-textarea"><span className="form-field-label">소개글</span><Textarea name="intro" defaultValue={site.intro ?? ''} rows={2} /></label><label className="site-create-textarea"><span className="form-field-label">본문</span><Textarea name="content" defaultValue={site.content ?? ''} rows={5} /></label></div></section><section className="account-detail-card"><div className="account-detail-card-heading"><div><p className="ws-eyebrow">APPEARANCE & VISIBILITY</p><h3>디자인 및 공개</h3></div></div><div className="site-edit-page-fields"><FormField name="themeColor" label="테마 색상" type="color" defaultValue={site.themeColor} /><FormField name="backgroundColor" label="배경 색상" type="color" defaultValue={site.backgroundColor} /><label className="site-edit-toggle"><span>검색 엔진 노출</span><Switch name="searchEngineExposed" defaultChecked={site.searchEngineExposed} /></label><label className="site-edit-toggle"><span>이미지 노출</span><Switch name="imageExposed" defaultChecked={site.imageExposed} /></label><p className="form-field-hint">분류 코드와 이미지는 기존 설정을 유지합니다.</p></div></section>{error && <Alert variant="danger" title="저장하지 못했습니다" role="alert">{error}</Alert>}<div className="workspace-page-actions"><Link className="button button--small button--secondary" to={`/workspace/site-details/${siteId}`}>취소</Link><div className="workspace-page-actions-primary"><Button size="small" type="submit" disabled={saving}>{saving ? '저장 중…' : '저장'}</Button></div></div></form></>}</div>
}
