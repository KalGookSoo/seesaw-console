/* eslint-disable react-refresh/only-export-components -- 블록별 속성 편집기를 registry에 등록만 하는 파일 */
import type { Editor } from '@tiptap/core'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Textarea } from '../../components/Textarea'
import { useState } from 'react'
import type { GalleryItem, GalleryLayout, SlideItem } from './blocks'
import { COORDINATE, parseYoutubeId } from './blocks'
import { geocode, naverMapsClientId } from './geocode'
import type { GeocodeResult } from './geocode'
import { Field, HrefField, Segmented, Toggle } from './fields'
import { mediaUrl } from './media'
import { convertTextBlock, replaceBlock, updateBlockAttributes } from './operations'
import { propertyEditors } from './registry'
import type { BlockPropertyProps } from './registry'

const alignOptions = [{ value: 'left' as const, label: '왼쪽' }, { value: 'center' as const, label: '가운데' }]

propertyEditors.ssTitle = ({ block, set }) => <Segmented label="정렬" value={block.node.attrs.align} options={alignOptions} onChange={(align) => set({ align })} />

function TextKind({ editor, block }: BlockPropertyProps) {
  const kind = block.node.type.name === 'ssList' ? (block.node.attrs.ordered ? 'ordered' : 'bullet') : 'text'
  return <Segmented label="형식" value={kind} options={[{ value: 'text', label: '본문형' }, { value: 'bullet', label: '기호형 목록' }, { value: 'ordered', label: '번호형 목록' }]}
    onChange={(next) => {
      if (next === kind) return
      if (next !== 'text' && kind !== 'text') { updateBlockAttributes(editor, block.pos, { ordered: next === 'ordered' }); return }
      replaceBlock(editor, block.pos, convertTextBlock(block.node.toJSON(), next === 'text' ? { kind: 'text' } : { kind: 'list', ordered: next === 'ordered' }))
    }} />
}

propertyEditors.ssText = (props) => <><TextKind {...props} /><Segmented label="정렬" value={props.block.node.attrs.align} options={alignOptions} onChange={(align) => props.set({ align })} /></>
propertyEditors.ssList = (props) => <><TextKind {...props} /><Segmented label="정렬" value={props.block.node.attrs.align} options={alignOptions} onChange={(align) => props.set({ align })} /><p className="sp-field-hint">목록 항목에서 Enter를 누르면 항목이 추가됩니다.</p><Button size="small" variant="secondary" onClick={() => {
  const end = props.block.pos + props.block.node.nodeSize - 1
  props.editor.chain().insertContentAt(end, { type: 'listItem', content: [{ type: 'paragraph' }] }).focus(end + 2).run()
}}>목록 항목 추가</Button></>

propertyEditors.ssImage = ({ block, set, requestImages }) => {
  const { src, alt, href, align } = block.node.attrs
  return <>
    <div className="sp-image-pick">{src ? <img src={mediaUrl(src)} alt="" /> : <span>선택한 이미지 없음</span>}<Button size="small" variant="secondary" onClick={() => requestImages({ multiple: false, onSelect: ([url]) => set({ src: url }) })}>{src ? '이미지 바꾸기' : '이미지 올리기'}</Button></div>
    <Field label="대체 텍스트" hint="이미지를 볼 수 없는 사용자에게 읽어 줄 설명">{(id) => <Input id={id} value={alt} maxLength={200} onChange={(event) => set({ alt: event.target.value })} />}</Field>
    <HrefField label="링크 URL(선택)" value={href} onChange={(value) => set({ href: value.trim() })} />
    <Segmented label="정렬" value={align} options={alignOptions} onChange={(next) => set({ align: next })} />
    <Toggle label="이미지 크게 보기" checked={block.node.attrs.viewer} onChange={(checked) => set({ viewer: checked })} />
    <p className="sp-field-hint">{href ? '링크를 넣은 이미지는 누르면 링크로 이동하므로 크게 보기가 적용되지 않습니다.' : '사이트에서 이미지를 누르면 화면 가득 크게 보여 줍니다.'}</p>
  </>
}

const layoutOptions: { value: GalleryLayout; label: string }[] = [{ value: 'left', label: '이미지 왼쪽' }, { value: 'right', label: '이미지 오른쪽' }, { value: 'col1', label: '1단' }, { value: 'col2', label: '2단' }, { value: 'col3', label: '3단' }]
const emptyItem = (): GalleryItem => ({ src: '', alt: '', title: '타이틀', description: '설명을 입력하세요.' })

propertyEditors.ssGallery = ({ block, set, requestImages }) => {
  const { layout, showTitle, showDescription } = block.node.attrs
  const items = block.node.attrs.items as GalleryItem[]
  const setItem = (index: number, patch: Partial<GalleryItem>) => set({ items: items.map((item, i) => i === index ? { ...item, ...patch } : item) })
  return <>
    <Segmented label="레이아웃" value={layout} options={layoutOptions} onChange={(next) => set({ layout: next })} />
    <Toggle label="타이틀 쓰기" checked={showTitle} onChange={(checked) => set({ showTitle: checked })} />
    <Toggle label="설명 쓰기" checked={showDescription} onChange={(checked) => set({ showDescription: checked })} />
    <Toggle label="이미지 크게 보기" checked={block.node.attrs.viewer} onChange={(checked) => set({ viewer: checked })} />
    <div className="sp-items">{items.map((item, index) => <fieldset key={index} className="sp-item"><legend>항목 {index + 1}</legend>
      <div className="sp-image-pick">{item.src ? <img src={mediaUrl(item.src)} alt="" /> : <span>이미지 없음</span>}<Button size="small" variant="secondary" onClick={() => requestImages({ multiple: false, onSelect: ([url]) => setItem(index, { src: url }) })}>{item.src ? '바꾸기' : '이미지 올리기'}</Button></div>
      <Field label="대체 텍스트">{(id) => <Input id={id} value={item.alt} maxLength={200} onChange={(event) => setItem(index, { alt: event.target.value })} />}</Field>
      {showTitle && <Field label="타이틀">{(id) => <Input id={id} value={item.title} maxLength={100} onChange={(event) => setItem(index, { title: event.target.value })} />}</Field>}
      {showDescription && <Field label="설명">{(id) => <Textarea id={id} rows={3} value={item.description} maxLength={1000} onChange={(event) => setItem(index, { description: event.target.value })} />}</Field>}
      <Button size="small" variant="outline-danger" disabled={items.length <= 1} onClick={() => set({ items: items.filter((_, i) => i !== index) })}>항목 삭제</Button>
    </fieldset>)}</div>
    <div className="sp-row"><Button size="small" variant="secondary" onClick={() => set({ items: [...items, emptyItem()] })}>항목 추가</Button><Button size="small" variant="secondary" onClick={() => requestImages({ multiple: true, onSelect: (urls) => set({ items: [...items.filter((item) => item.src), ...urls.map((url) => ({ ...emptyItem(), src: url }))] }) })}>이미지 여러 장 올리기</Button></div>
  </>
}

propertyEditors.ssButton = ({ block, set }) => {
  const { label, href, align, variant } = block.node.attrs
  return <>
    <Field label="문구">{(id) => <Input id={id} value={label} maxLength={50} onChange={(event) => set({ label: event.target.value })} />}</Field>
    <HrefField value={href} onChange={(value) => set({ href: value.trim() })} />
    <Segmented label="정렬" value={align} options={[...alignOptions, { value: 'right', label: '오른쪽' }]} onChange={(next) => set({ align: next })} />
    <Segmented label="스타일" value={variant} options={[{ value: 'fill', label: '채움' }, { value: 'outline', label: '테두리' }]} onChange={(next) => set({ variant: next })} />
  </>
}

propertyEditors.ssDivider = ({ block, set }) => <>
  <Segmented label="선 모양" value={block.node.attrs.lineStyle} options={[{ value: 'solid', label: '실선' }, { value: 'dashed', label: '점선' }]} onChange={(lineStyle) => set({ lineStyle })} />
  <Segmented label="여백" value={block.node.attrs.spacing} options={[{ value: 'sm', label: '좁게' }, { value: 'md', label: '보통' }, { value: 'lg', label: '넓게' }]} onChange={(spacing) => set({ spacing })} />
</>

propertyEditors.ssTable = ({ editor }) => {
  const run = (command: (chain: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => command(editor.chain().focus()).run()
  const inTable = editor.isActive('table')
  return <>
    {!inTable && <p className="sp-field-hint">표 안의 칸을 클릭한 뒤 행·열을 추가하거나 삭제하세요.</p>}
    <div className="sp-grid-buttons">
      <Button size="small" variant="secondary" disabled={!inTable} onClick={() => run((chain) => chain.addRowAfter())}>아래에 행 추가</Button>
      <Button size="small" variant="secondary" disabled={!inTable} onClick={() => run((chain) => chain.addColumnAfter())}>오른쪽에 열 추가</Button>
      <Button size="small" variant="secondary" disabled={!inTable} onClick={() => run((chain) => chain.deleteRow())}>행 삭제</Button>
      <Button size="small" variant="secondary" disabled={!inTable} onClick={() => run((chain) => chain.deleteColumn())}>열 삭제</Button>
      <Button size="small" variant="secondary" disabled={!inTable} onClick={() => run((chain) => chain.toggleHeaderRow())}>머리글 행 켜기/끄기</Button>
    </div>
  </>
}


function VideoProperties({ block, set }: BlockPropertyProps) {
  const videoId: string = block.node.attrs.videoId
  const [input, setInput] = useState(videoId ? `https://youtu.be/${videoId}` : '')
  const parsed = input.trim() ? parseYoutubeId(input) : null
  return <>
    <Field label="유튜브 주소" hint={input.trim() && !parsed ? '유튜브 영상 주소(youtube.com/watch, youtu.be, shorts)를 넣어 주세요.' : '주소를 넣으면 영상 ID를 찾아 미리보기를 보여 줍니다.'}>
      {(id) => <Input id={id} value={input} invalid={Boolean(input.trim()) && !parsed} placeholder="https://www.youtube.com/watch?v=" onChange={(event) => {
        setInput(event.target.value)
        const next = parseYoutubeId(event.target.value)
        if (next && next !== videoId) set({ videoId: next })
      }} />}
    </Field>
    {videoId && <p className="sp-field-hint">영상 ID: {videoId}</p>}
  </>
}

propertyEditors.ssVideo = (props) => <VideoProperties key={props.block.pos} {...props} />

propertyEditors.ssSlide = ({ block, set, requestImages }) => {
  const items = block.node.attrs.items as SlideItem[]
  const move = (index: number, offset: number) => {
    const next = [...items]
    const [item] = next.splice(index, 1)
    next.splice(index + offset, 0, item)
    set({ items: next })
  }
  return <>
    <Toggle label="자동 넘김" checked={block.node.attrs.autoplay} onChange={(checked) => set({ autoplay: checked })} />
    <Toggle label="이미지 크게 보기" checked={block.node.attrs.viewer} onChange={(checked) => set({ viewer: checked })} />
    <div className="sp-items">{items.map((item, index) => <fieldset key={index} className="sp-item"><legend>이미지 {index + 1}</legend>
      <div className="sp-image-pick"><img src={mediaUrl(item.src)} alt="" /><Button size="small" variant="secondary" onClick={() => requestImages({ multiple: false, onSelect: ([url]) => set({ items: items.map((current, i) => i === index ? { ...current, src: url } : current) }) })}>바꾸기</Button></div>
      <Field label="대체 텍스트">{(id) => <Input id={id} value={item.alt} maxLength={200} onChange={(event) => set({ items: items.map((current, i) => i === index ? { ...current, alt: event.target.value } : current) })} />}</Field>
      <div className="sp-row">
        <Button size="small" variant="secondary" disabled={index === 0} onClick={() => move(index, -1)}>앞으로</Button>
        <Button size="small" variant="secondary" disabled={index === items.length - 1} onClick={() => move(index, 1)}>뒤로</Button>
        <Button size="small" variant="outline-danger" onClick={() => set({ items: items.filter((_, i) => i !== index) })}>삭제</Button>
      </div>
    </fieldset>)}</div>
    <Button size="small" variant="secondary" onClick={() => requestImages({ multiple: true, onSelect: (urls) => set({ items: [...items, ...urls.map((url) => ({ src: url, alt: '' }))] }) })}>이미지 올리기</Button>
  </>
}

function AddressSearch({ onSelect }: { onSelect: (result: GeocodeResult) => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodeResult[]>()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  async function search() {
    if (query.trim().length < 2 || pending) return
    setPending(true)
    setMessage('')
    try {
      const found = await geocode(query.trim())
      setResults(found)
      if (!found.length) setMessage('검색 결과가 없습니다. 도로명이나 지번 주소로 검색해 보세요.')
    } catch (error) {
      setResults(undefined)
      setMessage(error instanceof Error ? error.message : '주소를 검색하지 못했습니다.')
    } finally { setPending(false) }
  }
  return <div className="sp-field">
    <Field label="주소 검색">{(id) => <div className="sp-row"><Input id={id} value={query} placeholder="예: 대전 서구 둔산로 100" onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void search() } }} /><Button size="small" variant="secondary" disabled={pending || query.trim().length < 2} onClick={() => void search()}>{pending ? '검색 중…' : '검색'}</Button></div>}</Field>
    {message && <p className="sp-field-hint" role="status">{message}</p>}
    {results && results.length > 0 && <ul className="sp-search-results">{results.map((result) => <li key={`${result.lat},${result.lng},${result.address}`}><button type="button" onClick={() => { onSelect(result); setResults(undefined) }}>{result.address}</button></li>)}</ul>}
  </div>
}

propertyEditors.ssMap = ({ block, set }) => {
  const { name, address, lat, lng } = block.node.attrs
  const invalid = (value: string) => value !== '' && !COORDINATE.test(value)
  return <>
    {naverMapsClientId ? <AddressSearch onSelect={(result) => set({ address: result.address, lat: result.lat, lng: result.lng })} /> : <p className="sp-field-hint">주소 검색을 쓰려면 콘솔에 VITE_NAVER_MAPS_CLIENT_ID를 설정하세요. 지금은 위도·경도를 직접 입력합니다.</p>}
    <Field label="장소 이름">{(id) => <Input id={id} value={name} maxLength={100} placeholder="예: 대전시청" onChange={(event) => set({ name: event.target.value })} />}</Field>
    <Field label="주소">{(id) => <Input id={id} value={address} maxLength={300} onChange={(event) => set({ address: event.target.value })} />}</Field>
    <div className="sp-row">
      <Field label="위도" hint={invalid(lat) ? '숫자로 입력하세요.' : undefined}>{(id) => <Input id={id} value={lat} invalid={invalid(lat)} inputMode="decimal" placeholder="36.3504" onChange={(event) => set({ lat: event.target.value.trim() })} />}</Field>
      <Field label="경도" hint={invalid(lng) ? '숫자로 입력하세요.' : undefined}>{(id) => <Input id={id} value={lng} invalid={invalid(lng)} inputMode="decimal" placeholder="127.3845" onChange={(event) => set({ lng: event.target.value.trim() })} />}</Field>
    </div>
  </>
}
