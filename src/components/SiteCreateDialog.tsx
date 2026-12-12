import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { createSiteRequest, getSiteDistributionCodes, useSession } from '../auth/session'
import { Button } from './Button'
import { FormField } from './FormField'
import { Dropdown } from './Dropdown'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { Textarea } from './Textarea'

const steps = ['기본 정보', '소개와 연락처', '디자인', '공개 설정', '최종 확인']
const initial = { name: '', domainName: '', description: '', distributionCode: '', tags: '', contactNumber: '', intro: '', content: '', address: '', zipcode: '', themeColor: '#cc4202', backgroundColor: '#ffffff' }
type Field = keyof typeof initial
type Code = { id: string; name: string; description: string | null; children?: Code[] }
type CodeState = 'loading' | 'ready' | 'error'

/** loadCodes와 createSite는 스타일 가이드처럼 서버를 쓰지 않는 화면에서만 바꾼다. */
export function SiteCreateDialog({ onClose, onCreated, loadCodes = getSiteDistributionCodes, createSite = createSiteRequest }: { onClose: () => void; onCreated: (id: string) => void; loadCodes?: typeof getSiteDistributionCodes; createSite?: typeof createSiteRequest }) {
  const [values, setValues] = useState(initial)
  const [step, setStep] = useState(0)
  const [codes, setCodes] = useState<Code[]>([])
  const [codeState, setCodeState] = useState<CodeState>('loading')
  const [codeAttempt, setCodeAttempt] = useState(0)
  const [codePath, setCodePath] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [searchExposed, setSearchExposed] = useState<boolean | null>(null)
  const [imageExposed, setImageExposed] = useState<boolean | null>(null)
  const [profileImage, setProfileImage] = useState<File | null>(null)
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null)
  const profileId = useId()
  const backgroundId = useId()
  const profileRef = useRef<HTMLInputElement>(null)
  const backgroundRef = useRef<HTMLInputElement>(null)
  const [profilePreview, setProfilePreview] = useState('')
  const [backgroundPreview, setBackgroundPreview] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)
  const domainRef = useRef<HTMLInputElement>(null)
  const { setUser } = useSession()
  useEffect(() => () => { if (profilePreview) URL.revokeObjectURL(profilePreview) }, [profilePreview])
  useEffect(() => () => { if (backgroundPreview) URL.revokeObjectURL(backgroundPreview) }, [backgroundPreview])
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new DOMException('시간 초과', 'TimeoutError')), 15000)
    loadCodes(controller.signal).then(async (response) => {
      if (!response.ok) throw new Error('코드 조회 실패')
      const data: unknown = await response.json()
      if (!data || typeof data !== 'object' || !('codes' in data) || !Array.isArray(data.codes)) throw new Error('잘못된 코드 응답')
      setCodes(data.codes as Code[]); setCodeState('ready')
    }).catch(() => { if (!controller.signal.aborted || !controller.signal.reason || controller.signal.reason.name !== 'AbortError') setCodeState('error') }).finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); controller.abort() }
  }, [codeAttempt, loadCodes])
  const navigate = useNavigate()
  const set = (key: Field, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const validDomain = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(values.domainName.trim())
  const nameError = submitted && !values.name.trim() ? '사이트 이름을 입력해 주세요.' : ''
  const domainError = !submitted ? '' : !values.domainName.trim() ? '도메인을 입력해 주세요.' : !validDomain ? '프로토콜이나 경로를 제외한 도메인을 입력해 주세요.' : ''
  const field = (label: string, key: Field, extra = {}) => <FormField label={label} value={values[key]} onChange={(event) => set(key, event.target.value)} {...extra} />
  const codeLevels: Code[][] = []
  let level = codes
  for (const id of codePath) {
    if (!level.length) break
    codeLevels.push(level)
    level = level.find((code) => code.id === id)?.children ?? []
  }
  if (level.length) codeLevels.push(level)
  const selectedCode = codeLevels.flat().find((code) => code.id === values.distributionCode)
  function next() {
    setError('')
    if (step === 0) {
      setSubmitted(true)
      if (!values.name.trim()) { nameRef.current?.focus(); return }
      if (!validDomain) { domainRef.current?.focus(); return }
    }
    if (step === 2 && [profileImage, backgroundImage].some((file) => file && (file.size > 50 * 1024 * 1024 || !file.type.startsWith('image/')))) { setError('이미지는 각각 50MB 이하의 이미지 파일을 선택해 주세요.'); return }
    if (step === 3 && (searchExposed === null || imageExposed === null)) { setError('두 노출 설정을 각각 선택해 주세요.'); return }
    setStep((current) => current + 1)
  }
  async function submit() {
    if (pending || searchExposed === null || imageExposed === null) return
    const body = new FormData()
    for (const key of ['name', 'domainName', 'description', 'distributionCode', 'tags', 'contactNumber', 'intro', 'content', 'themeColor', 'backgroundColor'] as const) {
      const value = values[key].trim()
      if (value) body.set(key, key === 'domainName' ? value.toLowerCase() : value)
    }
    if (values.address.trim()) body.set('address.value', values.address.trim())
    if (values.zipcode.trim()) body.set('address.zipcode', values.zipcode.trim())
    body.set('searchEngineExposed', String(searchExposed)); body.set('imageExposed', String(imageExposed))
    if (profileImage) body.set('profileImage', profileImage)
    if (backgroundImage) body.set('backgroundImage', backgroundImage)
    setPending(true); setError('')
    try {
      const response = await createSite(body)
      if (response.status === 401) { setUser(null); navigate('/sign-in', { replace: true }); return }
      if (!response.ok) { setError(response.status === 409 ? '이미 등록된 도메인입니다. 이전 단계에서 도메인을 변경해 주세요.' : response.status === 403 ? '사이트를 생성할 권한이 없습니다.' : response.status === 400 || response.status === 422 ? '입력한 사이트 정보를 확인해 주세요.' : '생성 결과를 확인하지 못했습니다. 사이트 목록을 확인해 주세요.'); return }
      onCreated((await response.json() as { id: string }).id)
    } catch { setError('생성 결과를 확인하지 못했습니다. 연결 상태와 사이트 목록을 확인해 주세요.') }
    finally { setPending(false) }
  }
  return <Modal open onOpenChange={(open) => { if (!open && !pending) onClose() }}><ModalContent className="site-create-modal" size="medium" onInteractOutside={(event) => { if (pending) event.preventDefault() }} onEscapeKeyDown={(event) => { if (pending) event.preventDefault() }}>
    <ModalTitle>사이트 생성</ModalTitle><ModalDescription>사이트 정보를 입력하고 공개 설정을 확인하세요. 생성자가 사이트 관리자가 됩니다.</ModalDescription>
    <form className="site-create-form" noValidate onSubmit={(event) => { event.preventDefault(); if (step === steps.length - 1) void submit(); else next() }}>
      <div className="site-create-progress" aria-label={`전체 ${steps.length}단계 중 ${step + 1}단계`}><span>STEP {step + 1} / {steps.length}</span><span>{steps[step]}</span><progress value={step + 1} max={steps.length} /></div>
      <div className="site-create-body">
        <h3>{steps[step]}</h3>
        {step === 0 && <div className="site-create-fields"><FormField ref={nameRef} label="사이트 이름" maxLength={255} value={values.name} onChange={(event) => set('name', event.target.value)} required error={nameError} placeholder="예: 리뷰" /><FormField ref={domainRef} label="도메인" maxLength={253} value={values.domainName} onChange={(event) => set('domainName', event.target.value)} required error={domainError} placeholder="예: review.example.com" hint="프로토콜을 제외한 호스트 이름을 입력하세요." />{field('설명', 'description', { maxLength: 255, placeholder: '사이트에 대한 간단한 설명' })}<div className="site-create-fields"><span className="form-field-label">분류 코드</span>{codeState === 'loading' ? <p className="form-field-hint" role="status">분류 코드를 불러오는 중입니다.</p> : codeState === 'error' ? <div><p className="site-create-error" role="alert">분류 코드를 불러오지 못했습니다.</p><Button size="small" variant="secondary" onClick={() => { setCodeState('loading'); setCodeAttempt((value) => value + 1) }}>다시 시도</Button></div> : codes.length === 0 ? <p className="form-field-hint">등록된 분류 코드가 없습니다. 선택하지 않고 계속할 수 있습니다.</p> : <>{codeLevels.map((options, index) => <Dropdown key={index} layer="modal" aria-label={`${index + 1}단계 분류 코드`} value={codePath[index] || ''} placeholder={`${index + 1}단계 분류 선택`} options={options.map((code) => ({ value: code.id, label: code.description || code.name }))} onValueChange={(value) => { const path = [...codePath.slice(0, index), value]; setCodePath(path); set('distributionCode', value) }} />)}{codePath.length > 0 && <Button size="small" variant="link" onClick={() => { setCodePath([]); set('distributionCode', '') }}>분류 선택 해제</Button>}</>}</div></div>}
        {step === 1 && <div className="site-create-fields">{field('태그', 'tags', { hint: '# 또는 쉼표로 구분합니다.' })}{field('연락처', 'contactNumber', { type: 'tel' })}{field('우편번호', 'zipcode')}{field('주소', 'address')}<label className="site-create-textarea"><span className="form-field-label">소개글</span><Textarea value={values.intro} onChange={(event) => set('intro', event.target.value)} rows={2} /></label><label className="site-create-textarea"><span className="form-field-label">본문</span><Textarea value={values.content} onChange={(event) => set('content', event.target.value)} rows={4} /></label></div>}
        {step === 2 && <div className="site-create-fields">{field('테마 색상', 'themeColor', { type: 'color' })}{field('배경 색상', 'backgroundColor', { type: 'color' })}<div className="site-create-file"><span className="form-field-label">프로필 이미지</span><div className="site-image-picker"><div className="site-image-preview">{profileImage && profilePreview && profileImage.type.startsWith('image/') && profileImage.size <= 50 * 1024 * 1024 ? <img src={profilePreview} alt="프로필 이미지 미리보기" /> : <span aria-hidden="true">▧</span>}</div><div className="site-image-controls"><label className="button button--small button--secondary" htmlFor={profileId}>이미지 선택</label><input className="visually-hidden" ref={profileRef} id={profileId} type="file" accept="image/*" aria-label="프로필 이미지" onChange={(event) => { const file = event.target.files?.[0] ?? null; setProfilePreview(file && file.type.startsWith('image/') && file.size <= 50 * 1024 * 1024 ? URL.createObjectURL(file) : ''); setProfileImage(file) }} />{profileImage && <><span className="site-image-filename">{profileImage.name}</span><Button size="small" variant="link" onClick={() => { setProfileImage(null); setProfilePreview(''); if (profileRef.current) profileRef.current.value = '' }}>선택 취소</Button></>}<p className="form-field-hint">이미지 파일 · 최대 50MB</p></div></div></div><div className="site-create-file"><span className="form-field-label">배경 이미지</span><div className="site-image-picker"><div className="site-image-preview site-create-background-preview">{backgroundImage && backgroundPreview && backgroundImage.type.startsWith('image/') && backgroundImage.size <= 50 * 1024 * 1024 ? <img src={backgroundPreview} alt="배경 이미지 미리보기" /> : <span aria-hidden="true">▧</span>}</div><div className="site-image-controls"><label className="button button--small button--secondary" htmlFor={backgroundId}>이미지 선택</label><input className="visually-hidden" ref={backgroundRef} id={backgroundId} type="file" accept="image/*" aria-label="배경 이미지" onChange={(event) => { const file = event.target.files?.[0] ?? null; setBackgroundPreview(file && file.type.startsWith('image/') && file.size <= 50 * 1024 * 1024 ? URL.createObjectURL(file) : ''); setBackgroundImage(file) }} />{backgroundImage && <><span className="site-image-filename">{backgroundImage.name}</span><Button size="small" variant="link" onClick={() => { setBackgroundImage(null); setBackgroundPreview(''); if (backgroundRef.current) backgroundRef.current.value = '' }}>선택 취소</Button></>}<p className="form-field-hint">이미지 파일 · 최대 50MB</p></div></div></div></div>}
        {step === 3 && <div className="site-create-fields">{([{ label: '검색 엔진 노출', text: '검색 엔진이 사이트 콘텐츠를 발견하도록 허용합니다. 실제 색인 여부는 검색 엔진에 따라 달라집니다.', value: searchExposed, set: setSearchExposed }, { label: '이미지 노출', text: '사이트에 등록된 이미지 노출 여부를 설정합니다.', value: imageExposed, set: setImageExposed }] as const).map((option) => <fieldset className="site-create-choice" key={option.label}><legend>{option.label}</legend><p>{option.text}</p><div>{[true, false].map((choice) => <label key={String(choice)}><input type="radio" name={option.label} checked={option.value === choice} onChange={() => option.set(choice)} />{choice ? '허용' : '허용 안 함'}</label>)}</div></fieldset>)}</div>}
        {step === 4 && <dl className="site-create-summary">{[['사이트 이름', values.name], ['도메인', values.domainName.toLowerCase()], ['설명', values.description], ['분류 코드', selectedCode ? selectedCode.description || selectedCode.name : ''], ['태그', values.tags], ['연락처', values.contactNumber], ['우편번호', values.zipcode], ['주소', values.address], ['소개글', values.intro], ['본문', values.content], ['테마 색상', values.themeColor], ['배경 색상', values.backgroundColor], ['프로필 이미지', profileImage?.name], ['배경 이미지', backgroundImage?.name], ['검색 엔진 노출', searchExposed ? '허용' : '허용 안 함'], ['이미지 노출', imageExposed ? '허용' : '허용 안 함']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '미입력'}</dd></div>)}</dl>}
      </div>
      {error && <p className="site-create-error" role="alert">{error}</p>}
      <div className="modal-actions">{step > 0 ? <Button size="small" variant="secondary" disabled={pending} onClick={() => { setStep(step - 1); setError('') }}>이전</Button> : <Button size="small" variant="secondary" onClick={onClose}>취소</Button>}<Button size="small" type="submit" disabled={pending}>{pending ? '생성 중…' : step === steps.length - 1 ? '사이트 생성' : '다음'}</Button></div>
    </form>
  </ModalContent></Modal>
}
