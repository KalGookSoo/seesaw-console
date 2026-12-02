import { useState } from 'react'
import { Button } from './Button'
import { SiteEditForm } from './SiteEditForm'
import type { SiteEditValues } from './SiteEditForm'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle } from './Modal'
import { SiteList } from './SiteList'

type GuideSite = Readonly<{ id: string; name: string; domain: string; role: string; description: string; tags: string; searchEngineExposed?: boolean; imageExposed?: boolean; canEdit: boolean; canDelete: boolean }> & Partial<SiteEditValues>

const sites: readonly GuideSite[] = [
  { id: 'reading', name: '대전 독서모임', domain: 'reading.example.com', role: '사이트 관리자', description: '책을 매개로 동네의 사람과 이야기를 연결하는 독서 커뮤니티입니다.', tags: '독서, 대전, 커뮤니티', searchEngineExposed: true, imageExposed: true, canEdit: true, canDelete: true },
  { id: 'archive', name: '마을 기록', domain: 'archive.example.com', role: '스태프', description: '지역의 일상과 기억을 모아 함께 기록하는 공간입니다.', tags: '기록, 지역', searchEngineExposed: false, imageExposed: false, canEdit: true, canDelete: true },
  { id: 'library', name: '작은 도서관', domain: 'library.example.com', role: '사이트 관리자', description: '함께 읽고 나누는 작은 도서관의 온라인 공간입니다.', tags: '도서관, 독서', canEdit: true, canDelete: true }
]

export function SiteListGuide() {
  const [siteItems, setSiteItems] = useState<readonly GuideSite[]>(sites)
  const [editId, setEditId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const selected = siteItems.find((site) => site.id === deleteId)
  const editing = siteItems.find((site) => site.id === editId)
  const openEdit = (id: string) => { const site = siteItems.find((item) => item.id === id); if (site) setEditId(id) }
  const describe = (id: string, action: string) => setMessage(`${siteItems.find((site) => site.id === id)?.name} ${action} 예시입니다.`)
  return <div className="site-list-guide">
    <h4>최고관리자 · 전체 사이트 관리</h4><p className="site-list-guide-intro">전체 사이트를 검색하고 생성·수정·삭제합니다.</p>
    <SiteList variant="admin" sites={siteItems} onSelect={(id) => describe(id, '선택')} onEdit={openEdit} onDelete={setDeleteId} onCreate={() => setMessage('사이트 추가 예시입니다.')} />
    <h4>관리자 · 할당된 사이트</h4><p className="site-list-guide-intro">할당된 사이트를 선택하거나 각 사이트의 편집 버튼으로 정보를 수정합니다.</p>
    <SiteList variant="assigned" sites={siteItems.filter((site) => site.id !== 'archive')} onSelect={(id) => describe(id, '선택')} onEdit={openEdit} />
    <h4>스태프 · 할당된 사이트</h4><p className="site-list-guide-intro">할당된 사이트만 표시하며, 추가와 삭제는 제공하지 않습니다.</p>
    <SiteList variant="assigned" sites={siteItems.filter((site) => site.id === 'archive')} onSelect={(id) => describe(id, '선택')} onEdit={openEdit} />
    <p className="site-list-guide-result" role="status">{message}</p>
    <Modal open={!!editing} onOpenChange={(open) => { if (!open) setEditId(null) }}><ModalContent className="site-edit-modal" size="large"><ModalTitle>사이트 정보 수정</ModalTitle><ModalDescription>사이트 정보를 수정합니다. 예시 화면에서만 반영됩니다.</ModalDescription>{editing && <SiteEditForm key={editing.id} initialValues={{ name: editing.name, domain: editing.domain, description: editing.description, distributionCode: editing.distributionCode ?? 'COMMUNITY', tags: editing.tags, contactNumber: editing.contactNumber ?? '042-000-0000', intro: editing.intro ?? editing.description, content: editing.content ?? editing.description, themeColor: editing.themeColor ?? '', backgroundColor: editing.backgroundColor ?? '', address: editing.address ?? { value: '', zipcode: '' }, searchEngineExposed: editing.searchEngineExposed ?? false, imageExposed: editing.imageExposed ?? false }} onSave={(values) => { setSiteItems((items) => items.map((site) => site.id === editId ? { ...site, ...values } : site)); setMessage(`${values.name} 수정 예시를 저장했습니다.`); setEditId(null) }} />}</ModalContent></Modal>
    <Modal open={!!selected} onOpenChange={(open) => { if (!open) setDeleteId(null) }}><ModalContent size="small"><ModalTitle>사이트 삭제 확인</ModalTitle><ModalDescription>{selected?.name} 삭제 예시입니다. 실제 사이트는 삭제되지 않습니다.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary" size="small">취소</Button></ModalClose><ModalClose asChild><Button variant="danger" size="small" onClick={() => setMessage('사이트 삭제 확인 예시입니다.')}>삭제 확인</Button></ModalClose></div></ModalContent></Modal>
  </div>
}
