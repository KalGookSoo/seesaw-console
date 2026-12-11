import { useId, useState } from 'react'
import { Button } from './Button'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'
import type { CategoryType } from './categoryTypes'
import { categoryTypeDetails, categoryTypeNames } from './categoryTypes'

function TypeIcon({ type }: { type: CategoryType }) {
  return <span className="category-type-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={categoryTypeDetails[type].icon} /></svg></span>
}

/** 드롭다운 대신 지금 유형을 카드로 보여 주고, 모달에서 유형별 특징을 비교해 고르게 한다. */
export function CategoryTypePicker({ value, disabled, onChange }: { value: CategoryType; disabled?: boolean; onChange: (type: CategoryType) => void }) {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState<CategoryType>(value)
  const labelId = useId()
  const types = Object.keys(categoryTypeNames) as CategoryType[]
  return <div className="category-type-field">
    <span className="form-field-label" id={labelId}>카테고리 유형</span>
    <div className="category-type-current" role="group" aria-labelledby={labelId}>
      <TypeIcon type={value} />
      <div><strong>{categoryTypeNames[value]}</strong><p>{categoryTypeDetails[value].summary}</p></div>
      <Button size="small" variant="secondary" disabled={disabled} onClick={() => { setChoice(value); setOpen(true) }}>유형 바꾸기</Button>
    </div>
    <Modal open={open} onOpenChange={setOpen}>
      {open && <ModalContent size="large" className="category-type-modal">
        <ModalTitle>카테고리 유형 선택</ModalTitle>
        <ModalDescription>유형에 따라 사이트에서 보이는 모습과 쓰는 방법이 달라집니다. 고른 뒤 기본 정보에서 저장해야 반영됩니다.</ModalDescription>
        <div className="category-type-grid" role="radiogroup" aria-label="카테고리 유형">
          {types.map((type) => <button key={type} type="button" role="radio" aria-checked={choice === type} aria-label={categoryTypeNames[type]} aria-describedby={`${labelId}-${type}`} className={`category-type-card${choice === type ? ' is-selected' : ''}`} onClick={() => setChoice(type)}>
            <TypeIcon type={type} />
            <span className="category-type-card-body" id={`${labelId}-${type}`}>
              <strong>{categoryTypeNames[type]}{type === value && <span className="category-type-badge">현재</span>}</strong>
              <span>{categoryTypeDetails[type].summary}</span>
              <small><b>이럴 때</b> {categoryTypeDetails[type].examples}</small>
              <small>{categoryTypeDetails[type].note}</small>
            </span>
          </button>)}
        </div>
        {choice !== value && <p className="category-type-change" role="status">‘{categoryTypeNames[value]}’에서 ‘{categoryTypeNames[choice]}’(으)로 바꿉니다. 사이트에서 보이는 방식과 쓰는 방법이 바뀝니다.</p>}
        <div className="static-content-modal-actions">
          <Button size="small" variant="secondary" onClick={() => setOpen(false)}>취소</Button>
          <Button size="small" onClick={() => { onChange(choice); setOpen(false) }}>{choice === value ? '그대로 두기' : `${categoryTypeNames[choice]}(으)로 선택`}</Button>
        </div>
      </ModalContent>}
    </Modal>
  </div>
}
