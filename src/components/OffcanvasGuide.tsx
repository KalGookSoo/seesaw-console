import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from './Button'
import { FormField } from './FormField'
import { Offcanvas, OffcanvasClose, OffcanvasContent, OffcanvasDescription, OffcanvasTitle, OffcanvasTrigger } from './Offcanvas'

export function OffcanvasGuide() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [saved, setSaved] = useState('')
  return <div className="button-guide offcanvas-guide">
    <h4>오른쪽 패널</h4><p>현재 화면의 맥락을 유지하면서 상세 정보나 간단한 설정을 확인합니다.</p>
    <Offcanvas><OffcanvasTrigger asChild><Button size="small">상세 정보 열기</Button></OffcanvasTrigger><OffcanvasContent><OffcanvasTitle>작업 상세</OffcanvasTitle><OffcanvasDescription>선택한 작업의 정보를 확인합니다.</OffcanvasDescription><div className="offcanvas-body"><p>관련된 내용을 이곳에서 확인할 수 있습니다.</p></div><div className="offcanvas-actions"><OffcanvasClose asChild><Button size="small">확인</Button></OffcanvasClose></div></OffcanvasContent></Offcanvas>
    <h4>왼쪽 탐색 패널</h4><p>좁은 화면에서 탐색 링크를 표시합니다.</p>
    <Offcanvas><OffcanvasTrigger asChild><Button size="small" variant="secondary">메뉴 열기</Button></OffcanvasTrigger><OffcanvasContent side="left"><OffcanvasTitle>스타일 가이드 메뉴</OffcanvasTitle><OffcanvasDescription>이동할 분류를 선택하세요.</OffcanvasDescription><nav className="offcanvas-body offcanvas-links" aria-label="오프캔버스 탐색"><OffcanvasClose asChild><Link to="/style-guide/foundation">디자인 토큰</Link></OffcanvasClose><OffcanvasClose asChild><Link to="/style-guide/atoms">Atoms</Link></OffcanvasClose><OffcanvasClose asChild><Link to="/style-guide/organisms">Organisms</Link></OffcanvasClose></nav></OffcanvasContent></Offcanvas>
    <h4>아래쪽 입력 패널</h4><p>짧은 입력 작업을 위한 아래쪽 패널입니다.</p>
    <Offcanvas open={open} onOpenChange={setOpen}><OffcanvasTrigger asChild><Button size="small" variant="secondary">이름 설정</Button></OffcanvasTrigger><OffcanvasContent side="bottom"><OffcanvasTitle>표시 이름 설정</OffcanvasTitle><OffcanvasDescription>화면에서 사용할 이름을 입력하세요.</OffcanvasDescription><form onSubmit={(event) => { event.preventDefault(); setSaved(name.trim()); setOpen(false) }}><div className="offcanvas-body"><FormField label="표시 이름" value={name} onChange={(event) => setName(event.target.value)} required /></div><div className="offcanvas-actions"><OffcanvasClose asChild><Button size="small" variant="secondary">취소</Button></OffcanvasClose><Button size="small" type="submit">저장</Button></div></form></OffcanvasContent></Offcanvas>
    {saved && <p role="status">저장된 이름: {saved}</p>}
    <h4>긴 내용</h4><p>내용이 길면 패널 안에서 스크롤할 수 있습니다.</p>
    <Offcanvas><OffcanvasTrigger asChild><Button size="small" variant="secondary">긴 내용 열기</Button></OffcanvasTrigger><OffcanvasContent><OffcanvasTitle>이용 안내</OffcanvasTitle><OffcanvasDescription>스크롤할 수 있는 긴 내용 예시입니다.</OffcanvasDescription><div className="offcanvas-body">{Array.from({ length: 16 }, (_, index) => <p key={index}>{index + 1}. 작업 전 필요한 정보를 확인해 주세요.</p>)}</div><div className="offcanvas-actions"><OffcanvasClose asChild><Button size="small">확인</Button></OffcanvasClose></div></OffcanvasContent></Offcanvas>
  </div>
}
