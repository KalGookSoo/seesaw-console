import { useState } from 'react'
import { Button } from './Button'
import { CloseButton } from './CloseButton'
import { Dropdown } from './Dropdown'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover'

export function PopoverGuide() {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('recent')
  const [applied, setApplied] = useState('최신순')
  return <div className="button-guide popover-guide">
    <h4>안내 팝오버</h4><p>버튼에 연결된 간단한 안내와 닫기 동작을 제공합니다.</p>
    <div className="popover-guide-example"><Popover><PopoverTrigger asChild><Button variant="secondary">도움말 보기</Button></PopoverTrigger><PopoverContent aria-label="사이트 공개 안내" align="start"><div className="popover-heading"><strong>사이트 공개 안내</strong><PopoverClose asChild><CloseButton size="small" label="안내 닫기" /></PopoverClose></div><p>공개 설정을 변경하면 방문자가 사이트를 볼 수 있습니다.</p></PopoverContent></Popover></div>
    <h4>입력과 드롭다운</h4><p>팝오버 안의 드롭다운을 열고 선택할 수 있습니다.</p>
    <div className="popover-guide-example"><Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button variant="secondary">정렬 설정</Button></PopoverTrigger><PopoverContent aria-label="정렬 설정" align="start"><form onSubmit={(event) => { event.preventDefault(); setApplied(value === 'recent' ? '최신순' : '이름순'); setOpen(false) }}><label className="form-field-label" htmlFor="popover-sort">정렬 기준</label><Dropdown id="popover-sort" value={value} onValueChange={setValue} options={[{ value: 'recent', label: '최신순' }, { value: 'name', label: '이름순' }]} /><div className="popover-actions"><PopoverClose asChild><Button variant="secondary" size="small">취소</Button></PopoverClose><Button type="submit" size="small">적용</Button></div></form></PopoverContent></Popover><p role="status">적용된 정렬: {applied}</p></div>
    <h4>사용 방식</h4><p>화면에 충분한 공간이 없으면 위치가 조정됩니다. Escape 또는 바깥 영역을 누르면 닫히고 포커스가 버튼으로 돌아갑니다.</p>
  </div>
}
