import { useRef } from 'react'
import { Button } from '../components/Button'
import type { BlockModel, GalleryLayout, LinkAction, LinkItem, MediaItem } from './blocks'
import { buttonIcons, galleryLayouts, LIMITS, linkActions, youtubeId } from './blocks'
import { IMAGE_TYPES } from './imageTypes'

export type PageOption = { id: string; name: string }
type Props<T extends BlockModel> = { block: T; disabled?: boolean; onChange: (block: T) => void }

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="block-field"><span className="block-field-label">{label}</span>{children}{hint && <span className="block-field-hint">{hint}</span>}</label>
}

function Segmented<T extends string>({ label, value, options, disabled, onChange }: { label: string; value: T; options: Record<T, string>; disabled?: boolean; onChange: (value: T) => void }) {
  return <div className="block-field" role="radiogroup" aria-label={label}>
    <span className="block-field-label">{label}</span>
    <div className="block-segmented">{(Object.keys(options) as T[]).map((key) => <button key={key} type="button" role="radio" aria-checked={value === key} className={value === key ? 'is-active' : ''} disabled={disabled} onClick={() => onChange(key)}>{options[key]}</button>)}</div>
  </div>
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return <label className="block-toggle"><input type="checkbox" className="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} /><span>{label}</span></label>
}

function move<T>(list: T[], index: number, offset: number) {
  const target = index + offset
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

function LinkFields({ item, index, withIcon, pages, disabled, onChange, onMove, onRemove, count }: { item: LinkItem; index: number; withIcon: boolean; pages: PageOption[]; disabled?: boolean; count: number; onChange: (item: LinkItem) => void; onMove: (offset: number) => void; onRemove: () => void }) {
  return <fieldset className="block-item">
    <legend>{index + 1}번째 버튼</legend>
    <div className="block-item-actions">
      <Button size="small" variant="secondary" iconOnly aria-label={`${index + 1}번째 버튼 위로`} disabled={disabled || index === 0} onClick={() => onMove(-1)}>↑</Button>
      <Button size="small" variant="secondary" iconOnly aria-label={`${index + 1}번째 버튼 아래로`} disabled={disabled || index === count - 1} onClick={() => onMove(1)}>↓</Button>
      <Button size="small" variant="outline-danger" disabled={disabled || count <= 1} onClick={onRemove}>빼기</Button>
    </div>
    {withIcon && <div className="block-field"><span className="block-field-label">아이콘</span><div className="block-icons">{buttonIcons.map((icon) => <button key={icon} type="button" aria-label={`아이콘 ${icon}`} aria-pressed={item.icon === icon} className={item.icon === icon ? 'is-active' : ''} disabled={disabled} onClick={() => onChange({ ...item, icon })}>{icon}</button>)}</div></div>}
    <Field label="버튼 이름" hint={`${item.label.length}/${LIMITS.label}자`}><input className="input" maxLength={LIMITS.label} value={item.label} disabled={disabled} onChange={(event) => onChange({ ...item, label: event.target.value })} /></Field>
    <Field label="누르면">
      <select className="input" value={item.action} disabled={disabled} onChange={(event) => onChange({ ...item, action: event.target.value as LinkAction, value: '' })}>
        {(Object.keys(linkActions) as LinkAction[]).map((action) => <option key={action} value={action}>{linkActions[action].name}</option>)}
      </select>
    </Field>
    {item.action === 'page' && <Field label="이동할 메뉴"><select className="input" value={item.value} disabled={disabled} onChange={(event) => onChange({ ...item, value: event.target.value })}><option value="">메뉴 선택</option>{pages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}</select></Field>}
    {item.action !== 'page' && item.action !== 'top' && <Field label={linkActions[item.action].name}><input className="input" value={item.value} placeholder={linkActions[item.action].placeholder} disabled={disabled} onChange={(event) => onChange({ ...item, value: event.target.value })} /></Field>}
  </fieldset>
}

function LinkList({ block, pages, disabled, onChange }: Props<Extract<BlockModel, { kind: 'buttons' | 'bars' }>> & { pages: PageOption[] }) {
  const max = block.kind === 'buttons' ? LIMITS.buttons : LIMITS.bars
  const set = (items: LinkItem[]) => onChange({ ...block, items })
  return <>
    {block.kind === 'bars' && <Segmented label="버튼 모양" value={block.variant} options={{ fill: '채우기', line: '선' }} disabled={disabled} onChange={(variant) => onChange({ ...block, variant })} />}
    {block.items.map((item, index) => <LinkFields key={index} item={item} index={index} count={block.items.length} withIcon={block.kind === 'buttons'} pages={pages} disabled={disabled}
      onChange={(next) => set(block.items.map((current, position) => position === index ? next : current))}
      onMove={(offset) => set(move(block.items, index, offset))}
      onRemove={() => set(block.items.filter((_, position) => position !== index))} />)}
    <Button size="small" variant="secondary" block disabled={disabled || block.items.length >= max} onClick={() => set([...block.items, { icon: block.kind === 'buttons' ? '🔗' : '', label: '', action: 'url', value: '' }])}>버튼 추가하기 ({block.items.length}/{max})</Button>
  </>
}

function MediaList({ block, disabled, onChange, onImageAdd }: Props<Extract<BlockModel, { kind: 'gallery' | 'slide' }>> & { onImageAdd: (url: string, file: File) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (items: MediaItem[]) => onChange({ ...block, items })
  function add(files: File[]) {
    const room = LIMITS.mediaItems - block.items.length
    const added = files.filter((file) => IMAGE_TYPES.includes(file.type)).slice(0, room).map((file) => {
      const src = URL.createObjectURL(file)
      onImageAdd(src, file)
      return { src, title: '', description: '' }
    })
    set([...block.items, ...added])
    if (fileRef.current) fileRef.current.value = ''
  }
  return <>
    <div className="block-media-drop" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); add(Array.from(event.dataTransfer.files)) }}>
      <Button size="small" variant="secondary" disabled={disabled || block.items.length >= LIMITS.mediaItems} onClick={() => fileRef.current?.click()}>이미지 추가</Button>
      <span>여기에 끌어다 놓아도 됩니다. ({block.items.length}/{LIMITS.mediaItems}장)</span>
      <input ref={fileRef} type="file" hidden multiple accept={IMAGE_TYPES.join(',')} aria-label="이미지 파일" onChange={(event) => add(Array.from(event.target.files ?? []))} />
    </div>
    {block.items.map((item, index) => <fieldset key={`${item.src}-${index}`} className="block-item block-media-item">
      <legend>{index + 1}번째 이미지</legend>
      <img src={item.src} alt="" />
      <div className="block-item-actions">
        <Button size="small" variant="secondary" iconOnly aria-label={`${index + 1}번째 이미지 앞으로`} disabled={disabled || index === 0} onClick={() => set(move(block.items, index, -1))}>↑</Button>
        <Button size="small" variant="secondary" iconOnly aria-label={`${index + 1}번째 이미지 뒤로`} disabled={disabled || index === block.items.length - 1} onClick={() => set(move(block.items, index, 1))}>↓</Button>
        <Button size="small" variant="outline-danger" disabled={disabled} onClick={() => set(block.items.filter((_, position) => position !== index))}>빼기</Button>
      </div>
      <Field label="제목"><input className="input" maxLength={LIMITS.itemTitle} value={item.title} disabled={disabled} onChange={(event) => set(block.items.map((current, position) => position === index ? { ...current, title: event.target.value } : current))} /></Field>
      <Field label="설명"><textarea className="input textarea" maxLength={LIMITS.itemDescription} value={item.description} disabled={disabled} onChange={(event) => set(block.items.map((current, position) => position === index ? { ...current, description: event.target.value } : current))} /></Field>
    </fieldset>)}
  </>
}

/** 오른쪽 속성 패널. 글·표 블록은 캔버스에서 바로 편집하므로 여기엔 표 모양만 있다. */
export function BlockProperties({ block, pages, disabled, onChange, onImageAdd }: { block: BlockModel; pages: PageOption[]; disabled?: boolean; onChange: (block: BlockModel) => void; onImageAdd: (url: string, file: File) => void }) {
  switch (block.kind) {
    case 'text': return <p className="block-properties-note">가운데 화면에서 바로 글을 고칩니다. 툴바로 제목·목록·표·이미지를 넣을 수 있고 이미지는 끌어다 놓거나 붙여 넣어도 됩니다.</p>
    case 'table': return <>
      <Segmented label="표 모양" value={block.style} options={{ basic: '기본', lined: '선', striped: '줄무늬', header: '머리글 강조' }} disabled={disabled} onChange={(style) => onChange({ ...block, style })} />
      <Toggle label="크게 보기 버튼 표시" checked={block.zoom} disabled={disabled} onChange={(zoom) => onChange({ ...block, zoom })} />
      <p className="block-properties-note">셀은 가운데 화면에서 고칩니다. 행·열 추가, 셀 합치기와 나누기는 표 도구 막대를 쓰세요. 최대 {LIMITS.tableRows}행 {LIMITS.tableCols}열입니다.</p>
    </>
    case 'buttons':
    case 'bars': return <LinkList block={block} pages={pages} disabled={disabled} onChange={onChange} />
    case 'gallery': return <>
      <Field label="제목" hint={`${block.title.length}/${LIMITS.galleryTitle}자, 비우면 표시하지 않습니다.`}><input className="input" maxLength={LIMITS.galleryTitle} value={block.title} disabled={disabled} onChange={(event) => onChange({ ...block, title: event.target.value })} /></Field>
      <Field label="배치"><select className="input" value={block.layout} disabled={disabled} onChange={(event) => onChange({ ...block, layout: event.target.value as GalleryLayout })}>{(Object.keys(galleryLayouts) as GalleryLayout[]).map((layout) => <option key={layout} value={layout}>{galleryLayouts[layout]}</option>)}</select></Field>
      {['grid', 'card', 'masonry', 'circle'].includes(block.layout) && <Segmented label="한 줄에 몇 장" value={String(block.columns) as '1' | '2' | '3'} options={{ 1: '1장', 2: '2장', 3: '3장' }} disabled={disabled} onChange={(columns) => onChange({ ...block, columns: Number(columns) as 1 | 2 | 3 })} />}
      <Toggle label="누르면 크게 보기" checked={block.viewer} disabled={disabled} onChange={(viewer) => onChange({ ...block, viewer })} />
      <MediaList block={block} disabled={disabled} onChange={onChange} onImageAdd={onImageAdd} />
    </>
    case 'slide': return <>
      <Segmented label="넘김 효과" value={block.effect} options={{ slide: '밀기', fade: '페이드', none: '없음' }} disabled={disabled} onChange={(effect) => onChange({ ...block, effect })} />
      <Toggle label="자동 재생" checked={block.autoplay} disabled={disabled} onChange={(autoplay) => onChange({ ...block, autoplay })} />
      <Field label={`넘김 간격 ${block.interval}초`}><input type="range" className="input-range" min={0.5} max={3} step={0.5} value={block.interval} disabled={disabled || !block.autoplay} onChange={(event) => onChange({ ...block, interval: Number(event.target.value) })} /></Field>
      <MediaList block={block} disabled={disabled} onChange={onChange} onImageAdd={onImageAdd} />
    </>
    case 'divider': return <>
      <Segmented label="모양" value={block.style} options={{ blank: '여백', solid: '실선', dashed: '점선' }} disabled={disabled} onChange={(style) => onChange({ ...block, style })} />
      <Segmented label="여백" value={block.size} options={{ s: '좁게', m: '보통', l: '넓게' }} disabled={disabled} onChange={(size) => onChange({ ...block, size })} />
    </>
    case 'video': return <>
      <Field label="유튜브 주소" hint={block.url && !youtubeId(block.url) ? '유튜브 동영상 주소가 아닙니다.' : 'youtube.com/watch, youtu.be, shorts 주소를 넣을 수 있습니다.'}><input className="input" value={block.url} placeholder="https://www.youtube.com/watch?v=" disabled={disabled} onChange={(event) => onChange({ ...block, url: event.target.value })} /></Field>
      <Field label="설명" hint={`${block.caption.length}/${LIMITS.caption}자`}><input className="input" maxLength={LIMITS.caption} value={block.caption} disabled={disabled} onChange={(event) => onChange({ ...block, caption: event.target.value })} /></Field>
    </>
    case 'map': return <>
      <Field label="장소 이름" hint={`${block.name.length}/${LIMITS.mapName}자`}><input className="input" maxLength={LIMITS.mapName} value={block.name} disabled={disabled} onChange={(event) => onChange({ ...block, name: event.target.value })} /></Field>
      <Field label="주소" hint={`${block.address.length}/${LIMITS.mapAddress}자`}><input className="input" maxLength={LIMITS.mapAddress} value={block.address} placeholder="대전광역시 서구 둔산로 100" disabled={disabled} onChange={(event) => onChange({ ...block, address: event.target.value })} /></Field>
      <p className="block-properties-note">주소 검색과 지도 그림은 네이버 지도 API 키가 있어야 해서 아직 넣지 않았습니다. 사이트에는 장소 이름, 주소, 네이버 지도 연결 버튼이 보입니다.</p>
    </>
  }
}
