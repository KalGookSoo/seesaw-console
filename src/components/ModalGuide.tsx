import { useState } from 'react'
import { Button } from './Button'
import { FormField } from './FormField'
import { Modal, ModalClose, ModalContent, ModalDescription, ModalTitle, ModalTrigger } from './Modal'

export function ModalGuide() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [savedName, setSavedName] = useState('')
  return <div className="button-guide modal-guide">
    <h4>기본 모달</h4><p>제목과 작은 보조 설명으로 맥락을 전달하고 구분선 아래에 작업 내용을 배치합니다.</p>
    <Modal><ModalTrigger asChild><Button>안내 열기</Button></ModalTrigger><ModalContent><ModalTitle>작업 안내</ModalTitle><ModalDescription>변경 사항을 확인한 후 작업을 계속할 수 있습니다.</ModalDescription><div className="modal-body"><p>모달을 닫으면 이전 화면으로 돌아갑니다.</p></div><div className="modal-actions"><ModalClose asChild><Button>확인</Button></ModalClose></div></ModalContent></Modal>
    <h4>입력 모달</h4><p>간단한 입력과 저장 결과를 확인합니다.</p>
    <Modal open={open} onOpenChange={setOpen}><ModalTrigger asChild><Button variant="secondary">이름 입력</Button></ModalTrigger><ModalContent><ModalTitle>이름 변경</ModalTitle><ModalDescription>화면에 표시할 이름을 입력하세요.</ModalDescription><form onSubmit={(event) => { event.preventDefault(); setSavedName(name.trim()); setOpen(false) }}><div className="modal-body"><FormField label="표시 이름" value={name} onChange={(event) => setName(event.target.value)} required /></div><div className="modal-actions"><ModalClose asChild><Button variant="secondary">취소</Button></ModalClose><Button type="submit">저장</Button></div></form></ModalContent></Modal>
    {savedName && <p role="status">저장된 이름: {savedName}</p>}
    <h4>위험 작업 확인</h4><p>대상과 결과를 명확하게 안내합니다.</p>
    <Modal><ModalTrigger asChild><Button variant="outline-danger">삭제 확인</Button></ModalTrigger><ModalContent size="small"><ModalTitle>항목을 삭제할까요?</ModalTitle><ModalDescription>삭제한 항목은 복구할 수 없습니다. 계속 진행하기 전에 내용을 확인하세요.</ModalDescription><div className="modal-actions"><ModalClose asChild><Button variant="secondary">취소</Button></ModalClose><ModalClose asChild><Button variant="danger">삭제</Button></ModalClose></div></ModalContent></Modal>
    <h4>긴 내용</h4><p>화면이 작거나 내용이 길어도 모달 안에서 스크롤할 수 있습니다.</p>
    <Modal><ModalTrigger asChild><Button variant="secondary">긴 내용 보기</Button></ModalTrigger><ModalContent size="large"><ModalTitle>이용 안내</ModalTitle><ModalDescription>긴 콘텐츠의 스크롤을 확인하는 예시입니다.</ModalDescription><div className="modal-body modal-long-content">{Array.from({ length: 12 }, (_, index) => <p key={index}>{index + 1}. 작업 전 필요한 정보를 확인하고 변경 사항을 저장해 주세요.</p>)}</div><div className="modal-actions"><ModalClose asChild><Button>확인</Button></ModalClose></div></ModalContent></Modal>
  </div>
}
