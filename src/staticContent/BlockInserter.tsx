import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '../components/Popover'
import type { BlockKind } from './blocks'
import { blockInfo, paletteGroups } from './blocks'

/** 노션처럼 블록 사이의 + 를 누르면 검색할 수 있는 블록 메뉴를 연다. */
export function BlockInserter({ label, variant, disabled, onPick }: { label: string; variant: 'line' | 'button'; disabled?: boolean; onPick: (kind: BlockKind) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLowerCase()
  const groups = paletteGroups
    .map((group) => ({ ...group, kinds: group.kinds.filter((kind) => !keyword || `${group.name} ${blockInfo[kind].name} ${blockInfo[kind].description}`.toLowerCase().includes(keyword)) }))
    .filter((group) => group.kinds.length > 0)
  const first = groups[0]?.kinds[0]
  function pick(kind: BlockKind) {
    setOpen(false)
    setQuery('')
    onPick(kind)
  }
  return <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery('') }}>
    <div className={`block-inserter is-${variant}`}>
      <PopoverTrigger asChild>
        <button type="button" className="block-inserter-trigger" aria-label={label} disabled={disabled}>
          <span aria-hidden="true">+</span>{variant === 'button' && <span>블록 추가</span>}
        </button>
      </PopoverTrigger>
    </div>
    <PopoverContent className="block-menu" align="center" onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement).querySelector('input')?.focus() }}>
      <input className="input block-menu-search" type="search" aria-label="블록 검색" placeholder="블록 검색 (예: 버튼, 사진)" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && first) { event.preventDefault(); pick(first) } }} />
      <div className="block-menu-list" role="menu" aria-label="블록 종류">
        {groups.length === 0 && <p className="block-menu-empty">맞는 블록이 없습니다.</p>}
        {groups.map((group) => <div key={group.name} role="group" aria-label={group.name}>
          <p className="block-menu-group">{group.name}</p>
          {group.kinds.map((kind) => <button key={kind} type="button" role="menuitem" className="block-menu-item" onClick={() => pick(kind)}>
            <span className="block-menu-icon" aria-hidden="true">{blockInfo[kind].icon}</span>
            <span><strong>{blockInfo[kind].name}</strong><small>{blockInfo[kind].description}</small></span>
          </button>)}
        </div>)}
      </div>
    </PopoverContent>
  </Popover>
}
