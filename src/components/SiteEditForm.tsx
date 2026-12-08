import { useEffect, useId, useRef, useState } from 'react'
import { Button } from './Button'
import { FormField } from './FormField'
import { ModalClose } from './Modal'
import { Switch } from './Switch'
import { Textarea } from './Textarea'

export type SiteEditValues = Readonly<{
  name: string; domain: string; description: string; distributionCode: string; tags: string
  contactNumber: string; intro: string; content: string; themeColor: string; backgroundColor: string
  address: Readonly<{ value: string; zipcode: string }>; searchEngineExposed: boolean; imageExposed: boolean
}>

type SiteEditFormProps = Readonly<{ initialValues: SiteEditValues; mode?: 'create' | 'edit'; onSave: (values: SiteEditValues, profileImage: File | null) => void }>

export function SiteEditForm({ initialValues, mode = 'edit', onSave }: SiteEditFormProps) {
  const [fileError, setFileError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])
  const [blankError, setBlankError] = useState('')
  const introId = useId()
  const contentId = useId()
  const searchId = useId()
  const imageId = useId()
  const fileId = useId()
  const errorId = useId()
  return <form className="site-edit-form" onSubmit={(event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    const required = mode === 'create' ? ['name', 'domainName'] : ['name', 'domainName', 'description', 'distributionCode', 'tags', 'contactNumber', 'intro', 'content']
    if (required.some((key) => !text(key))) { setBlankError('필수 항목에 공백이 아닌 내용을 입력해 주세요.'); return }
    const file = data.get('profileImage')
    if (file instanceof File && file.size > 50 * 1024 * 1024) { setFileError('프로필 이미지는 최대 50MB까지 업로드할 수 있습니다.'); return }
    setBlankError('')
    onSave({ name: text('name'), domain: text('domainName'), description: text('description'), distributionCode: text('distributionCode'), tags: text('tags'), contactNumber: text('contactNumber'), intro: text('intro'), content: text('content'), themeColor: text('themeColor'), backgroundColor: text('backgroundColor'), address: { value: text('address.value'), zipcode: text('address.zipcode') }, searchEngineExposed: data.has('searchEngineExposed'), imageExposed: data.has('imageExposed') }, file instanceof File && file.size ? file : null)
  }}>
    <div className="site-edit-body">
      <p className="site-edit-required">* 필수 항목</p>
      <fieldset><legend>기본 정보</legend><div className="site-edit-grid"><FormField label="사이트 이름" name="name" defaultValue={initialValues.name} required /><FormField label="도메인" name="domainName" defaultValue={initialValues.domain} required /><FormField label="설명" name="description" defaultValue={initialValues.description} required={mode === 'edit'} /><FormField label="분류 코드" name="distributionCode" defaultValue={initialValues.distributionCode} required={mode === 'edit'} /><FormField label="태그" name="tags" defaultValue={initialValues.tags} hint="# 또는 쉼표로 구분합니다." required={mode === 'edit'} /><FormField label="연락처" name="contactNumber" type="tel" defaultValue={initialValues.contactNumber} required={mode === 'edit'} /></div></fieldset>
      <fieldset><legend>소개</legend><div className="site-edit-stack"><div><label className="form-field-label" htmlFor={introId}>소개글 {mode === 'edit' && <span className="form-field-required" aria-hidden="true">*</span>}</label><Textarea id={introId} name="intro" defaultValue={initialValues.intro} rows={2} required={mode === 'edit'} /></div><div><label className="form-field-label" htmlFor={contentId}>본문 {mode === 'edit' && <span className="form-field-required" aria-hidden="true">*</span>}</label><Textarea id={contentId} name="content" defaultValue={initialValues.content} rows={4} required={mode === 'edit'} /></div></div></fieldset>
      <fieldset><legend>주소와 디자인</legend><div className="site-edit-grid"><FormField label="주소" name="address.value" defaultValue={initialValues.address.value} /><FormField label="우편번호" name="address.zipcode" defaultValue={initialValues.address.zipcode} /><FormField label="테마 색상" name="themeColor" placeholder="#cc4202" defaultValue={initialValues.themeColor} /><FormField label="배경 색상" name="backgroundColor" placeholder="#ffffff" defaultValue={initialValues.backgroundColor} /><div className="site-edit-file"><span className="form-field-label">프로필 이미지</span><div className="site-image-picker"><div className="site-image-preview">{file && previewUrl ? <img src={previewUrl} alt="선택한 프로필 이미지 미리보기" /> : <span aria-hidden="true">▧</span>}</div><div className="site-image-controls"><label className="button button--small button--secondary" htmlFor={fileId}>이미지 선택</label><input className="visually-hidden" ref={fileRef} id={fileId} name="profileImage" type="file" accept="image/*" aria-label="프로필 이미지" aria-describedby={`${fileId}-hint${fileError ? ` ${errorId}` : ''}`} onChange={(event) => { const selected = event.target.files?.[0] ?? null; const error = selected && selected.size > 50 * 1024 * 1024 ? '프로필 이미지는 최대 50MB까지 업로드할 수 있습니다.' : selected && !selected.type.startsWith('image/') ? '이미지 파일을 선택해 주세요.' : ''; setFileError(error); setFile(error ? null : selected); setPreviewUrl(!error && selected ? URL.createObjectURL(selected) : '') }} />{file && <><span className="site-image-filename">{file.name}</span><Button size="small" variant="link" onClick={() => { setFile(null); setPreviewUrl(''); setFileError(''); if (fileRef.current) fileRef.current.value = '' }}>선택 취소</Button></>}<p className="form-field-hint" id={`${fileId}-hint`}>이미지 파일 · 최대 50MB · 예시에서는 업로드되지 않습니다.</p>{fileError && <p className="site-edit-error" id={errorId} role="alert">{fileError}</p>}</div></div></div></div></fieldset>
      <fieldset><legend>노출 설정</legend><div className="site-edit-switches"><label htmlFor={searchId}><span>검색 엔진 노출</span><Switch id={searchId} name="searchEngineExposed" defaultChecked={initialValues.searchEngineExposed} /></label><label htmlFor={imageId}><span>이미지 노출</span><Switch id={imageId} name="imageExposed" defaultChecked={initialValues.imageExposed} /></label></div></fieldset>
      {blankError && <p className="site-edit-error" role="alert">{blankError}</p>}
    </div>
    <div className="site-edit-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><Button type="submit" size="small" disabled={!!fileError}>저장</Button></div>
  </form>
}
