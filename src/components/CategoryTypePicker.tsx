import { useId, useState } from 'react'
import { Button } from './Button'
import { Modal, ModalContent, ModalDescription, ModalTitle } from './Modal'
import type { CategoryType } from './categoryTypes'
import { categoryTypeDetails, categoryTypeNames, unavailableCategoryTypes } from './categoryTypes'

function TypeIcon({ type }: { type: CategoryType }) {
  return <span className="category-type-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={categoryTypeDetails[type].icon} /></svg></span>
}

/** 드롭다운 대신 지금 유형을 카드로 보여 주고, 모달에서 유형별 특징을 비교해 고르게 한다. */
export function CategoryTypePicker({ value, disabled, readOnly = false, onChange }: { value: CategoryType; disabled?: boolean; readOnly?: boolean; onChange?: (type: CategoryType) => void }) {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState<CategoryType>(value)
  const labelId = useId()
  const types = Object.keys(categoryTypeNames) as CategoryType[]
  return <div className="category-type-field">
    <span className="form-field-label" id={labelId}>카테고리 유형</span>
    <div className="category-type-current" role="group" aria-labelledby={labelId}>
      <TypeIcon type={value} />
      <div><strong>{categoryTypeNames[value]}</strong><p>{categoryTypeDetails[value].summary}</p></div>
      {!readOnly && <Button size="small" variant="secondary" disabled={disabled} onClick={() => { setChoice(value); setOpen(true) }}>유형 고르기</Button>}
    </div>
    <p className={`category-type-lock${readOnly ? '' : ' is-warning'}`}>{readOnly ? '유형은 카테고리를 만들 때 정하며 바꿀 수 없습니다. 다른 유형이 필요하면 새 카테고리를 만들어 주세요.' : '카테고리를 만든 뒤에는 유형을 바꿀 수 없습니다. 용도에 맞는지 확인하고 골라 주세요.'}</p>
    <Modal open={open} onOpenChange={setOpen}>
      {open && <ModalContent size="large" className="category-type-modal">
        <ModalTitle>카테고리 유형 선택</ModalTitle>
        <ModalDescription>유형에 따라 사이트에서 보이는 모습과 쓰는 방법이 달라집니다. 카테고리를 만든 뒤에는 바꿀 수 없습니다.</ModalDescription>
        <div className="category-type-grid" role="radiogroup" aria-label="카테고리 유형">
          {types.map((type) => { const unavailable = unavailableCategoryTypes.has(type) && type !== value; return <button key={type} type="button" role="radio" aria-checked={choice === type} aria-label={categoryTypeNames[type]} aria-describedby={`${labelId}-${type}`} disabled={unavailable} className={`category-type-card${choice === type ? ' is-selected' : ''}${unavailable ? ' is-unavailable' : ''}`} onClick={() => setChoice(type)}>
            <TypeIcon type={type} />
            <span className="category-type-card-body" id={`${labelId}-${type}`}>
              <strong>{categoryTypeNames[type]}{type === value && <span className="category-type-badge">선택됨</span>}{unavailable && <span className="category-type-badge is-muted">준비 중</span>}</strong>
              <span>{categoryTypeDetails[type].summary}</span>
              <small><b>이럴 때</b> {categoryTypeDetails[type].examples}</small>
              <small>{categoryTypeDetails[type].note}</small>
            </span>
          </button> })}
        </div>
        <div className="static-content-modal-actions">
          <Button size="small" variant="secondary" onClick={() => setOpen(false)}>취소</Button>
          <Button size="small" onClick={() => { onChange?.(choice); setOpen(false) }}>{`${categoryTypeNames[choice]}(으)로 선택`}</Button>
        </div>
      </ModalContent>}
    </Modal>
  </div>
}
