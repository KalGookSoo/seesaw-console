import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import type { Editor, JSONContent } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import { Button } from '../../components/Button'
import { paletteGroups } from './catalog'
import { createExtensions } from './extensions'
import { ImageUploadModal } from './ImageUploadModal'
import type { ImageUploader } from './ImageUploadModal'
import { deleteBlock, duplicateBlock, getSelectedBlock, insertBlock, moveBlock } from './operations'
import type { MoveTarget } from './operations'
import { PropertyPanel } from './PropertyPanel'
import type { ImageRequest } from './registry'
import '../static-page.css'
import './editor.css'

type Viewport = 'pc' | 'mobile'

function Palette({ editor }: { editor: Editor }) {
  const [closed, setClosed] = useState<Record<string, boolean>>({})
  return <nav className="sp-palette" aria-label="구성요소">
    <h3 className="sp-panel-title">구성요소</h3>
    {paletteGroups.map((group) => <section key={group.id} className="sp-palette-group">
      <button type="button" className="sp-palette-heading" aria-expanded={!closed[group.id]} onClick={() => setClosed({ ...closed, [group.id]: !closed[group.id] })}><span>{group.label}</span><span aria-hidden="true">{closed[group.id] ? '+' : '−'}</span></button>
      {!closed[group.id] && <ul>{group.items.map((item) => <li key={item.id}><button type="button" className="sp-palette-item" onClick={() => insertBlock(editor, item.create())} aria-label={`${item.label} 추가`}><span><strong>{item.label}</strong><small>{item.description}</small></span><span className="sp-palette-add" aria-hidden="true">+</span></button></li>)}</ul>}
    </section>)}
  </nav>
}

const moves: { target: MoveTarget; label: string; icon: string }[] = [
  { target: 'top', label: '맨 위로', icon: '⤒' }, { target: 'up', label: '위로', icon: '↑' }, { target: 'down', label: '아래로', icon: '↓' }, { target: 'bottom', label: '맨 아래로', icon: '⤓' },
]

type ToolbarPosition = { top: number; left: number }

/** 선택한 블록 아래에 붙는 이동·복사·삭제 툴바 */
function BlockToolbar({ editor, position }: { editor: Editor; position: ToolbarPosition | null }) {
  const selected = getSelectedBlock(editor.state)
  const count = editor.state.doc.childCount
  if (!selected || !position) return null
  return <div className="sp-block-toolbar" style={{ top: position.top, left: position.left }} role="toolbar" aria-label="블록 도구">
    {moves.map((move) => <Button key={move.target} size="small" variant="secondary" iconOnly aria-label={move.label} title={move.label}
      disabled={(move.target === 'top' || move.target === 'up') ? selected.index === 0 : selected.index === count - 1}
      onMouseDown={(event) => event.preventDefault()} onClick={() => moveBlock(editor, move.target)}><span aria-hidden="true">{move.icon}</span></Button>)}
    <Button size="small" variant="secondary" onMouseDown={(event) => event.preventDefault()} onClick={() => duplicateBlock(editor)}>복사</Button>
    <Button size="small" variant="outline-danger" onMouseDown={(event) => event.preventDefault()} onClick={() => deleteBlock(editor)}>삭제</Button>
  </div>
}

/**
 * 정적 페이지 블록 편집기. 구성요소 팔레트 · 캔버스 · 속성 패널 3단 구성.
 * 저장·게시 같은 콘솔 업무 흐름은 바깥(StaticPageEditor)에서 onReady로 받은 editor로 처리한다.
 */
export function BlockEditor({ content, upload, onReady, onChange }: { content: JSONContent; upload: ImageUploader; onReady?: (editor: Editor) => void; onChange?: (editor: Editor) => void }) {
  const [, rerender] = useReducer((value: number) => value + 1, 0)
  const [viewport, setViewport] = useState<Viewport>('pc')
  const [imageRequest, setImageRequest] = useState<ImageRequest | null>(null)
  const [toolbar, setToolbar] = useState<ToolbarPosition | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  /** 화면이 그려진 뒤 선택 블록 위치를 재서 툴바를 블록 바로 아래에 둔다. */
  const measure = useCallback((current: Editor) => {
    requestAnimationFrame(() => {
      const canvas = canvasRef.current
      const selected = getSelectedBlock(current.state)
      const element = selected ? current.view.nodeDOM(selected.pos) : null
      if (!canvas || !(element instanceof HTMLElement)) { setToolbar(null); return }
      const canvasRect = canvas.getBoundingClientRect()
      const rect = element.getBoundingClientRect()
      setToolbar({ top: rect.bottom - canvasRect.top + canvas.scrollTop + 6, left: Math.max(0, rect.left - canvasRect.left + canvas.scrollLeft) })
    })
  }, [])
  const onChangeRef = useRef(onChange)
  useEffect(() => { onChangeRef.current = onChange }, [onChange])
  const editor = useEditor({
    extensions: createExtensions(),
    content,
    editorProps: { attributes: { class: 'ss-page sp-document', 'aria-label': '페이지 캔버스' } },
    onTransaction: ({ editor: current }) => { rerender(); measure(current) },
    onUpdate: ({ editor: current }) => onChangeRef.current?.(current),
  })
  useEffect(() => { if (editor) onReady?.(editor) }, [editor, onReady])
  useEffect(() => {
    if (!editor) return
    const update = () => measure(editor)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [editor, measure])
  if (!editor) return null
  const selected = getSelectedBlock(editor.state)
  return <div className="sp-editor">
    <Palette editor={editor} />
    <div className="sp-canvas-column">
      <div className="sp-canvas-bar">
        <div className="sp-segmented" role="group" aria-label="미리보기 폭">
          <Button size="small" variant={viewport === 'pc' ? 'primary' : 'secondary'} aria-pressed={viewport === 'pc'} onClick={() => { setViewport('pc'); measure(editor) }}>PC</Button>
          <Button size="small" variant={viewport === 'mobile' ? 'primary' : 'secondary'} aria-pressed={viewport === 'mobile'} onClick={() => { setViewport('mobile'); measure(editor) }}>모바일</Button>
        </div>
        <div className="sp-segmented" role="group" aria-label="편집 기록">
          <Button size="small" variant="secondary" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>되돌리기</Button>
          <Button size="small" variant="secondary" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>다시 실행</Button>
        </div>
      </div>
      <div className="sp-canvas" ref={canvasRef}>
        <div className={`sp-frame sp-frame--${viewport}`}>
          {editor.isEmpty && editor.state.doc.childCount === 0 && <p className="sp-canvas-empty">왼쪽 구성요소에서 + 를 눌러 블록을 추가하세요.</p>}
          <EditorContent editor={editor} />
        </div>
        <BlockToolbar editor={editor} position={toolbar} />
      </div>
    </div>
    <PropertyPanel editor={editor} block={selected} requestImages={setImageRequest} />
    <ImageUploadModal open={Boolean(imageRequest)} multiple={imageRequest?.multiple ?? false} upload={upload}
      onOpenChange={(open) => { if (!open) setImageRequest(null) }}
      onUploaded={(images) => imageRequest?.onSelect(images.map((image) => image.url))} />
  </div>
}
