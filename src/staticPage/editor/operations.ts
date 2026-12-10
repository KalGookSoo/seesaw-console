import type { Editor, JSONContent } from '@tiptap/core'
import type { Node as PmNode } from '@tiptap/pm/model'
import type { EditorState } from '@tiptap/pm/state'
import { NodeSelection, Selection } from '@tiptap/pm/state'

export type SelectedBlock = { pos: number; node: PmNode; index: number }

/** 현재 선택이 속한 최상위 블록을 찾는다. */
export function getSelectedBlock(state: EditorState): SelectedBlock | null {
  const { selection, doc } = state
  let pos: number | null = null
  if (selection instanceof NodeSelection && selection.$from.depth === 0) pos = selection.from
  else if (selection.$from.depth >= 1) pos = selection.$from.before(1)
  if (pos === null) return null
  const node = doc.nodeAt(pos)
  if (!node) return null
  return { pos, node, index: doc.resolve(pos).index(0) }
}

/** 블록 index의 문서 내 시작 위치 */
function positionOf(doc: PmNode, index: number) {
  let pos = 0
  for (let i = 0; i < index && i < doc.childCount; i += 1) pos += doc.child(i).nodeSize
  return pos
}

function selectBlock(tr: import('@tiptap/pm/state').Transaction, pos: number) {
  const node = tr.doc.nodeAt(pos)
  if (!node) return tr
  return tr.setSelection(node.isAtom ? NodeSelection.create(tr.doc, pos) : Selection.near(tr.doc.resolve(pos + 1)))
}

/** 선택한 블록 뒤(없으면 문서 끝)에 블록을 넣고 선택한다. */
export function insertBlock(editor: Editor, content: JSONContent) {
  const { state, view } = editor
  const selected = getSelectedBlock(state)
  const index = selected ? selected.index + 1 : state.doc.childCount
  const pos = positionOf(state.doc, index)
  const node = state.schema.nodeFromJSON(content)
  const tr = state.tr.insert(pos, node)
  view.dispatch(selectBlock(tr, pos).scrollIntoView())
  view.focus()
}

export type MoveTarget = 'top' | 'up' | 'down' | 'bottom'

export function moveBlock(editor: Editor, target: MoveTarget) {
  const { state, view } = editor
  const selected = getSelectedBlock(state)
  if (!selected) return
  const last = state.doc.childCount - 1
  const nextIndex = target === 'top' ? 0 : target === 'up' ? selected.index - 1 : target === 'down' ? selected.index + 1 : last
  if (nextIndex < 0 || nextIndex > last || nextIndex === selected.index) return
  const tr = state.tr.delete(selected.pos, selected.pos + selected.node.nodeSize)
  const pos = positionOf(tr.doc, nextIndex)
  tr.insert(pos, selected.node)
  view.dispatch(selectBlock(tr, pos).scrollIntoView())
  view.focus()
}

export function duplicateBlock(editor: Editor) {
  const { state, view } = editor
  const selected = getSelectedBlock(state)
  if (!selected) return
  const pos = selected.pos + selected.node.nodeSize
  const tr = state.tr.insert(pos, selected.node.copy(selected.node.content))
  view.dispatch(selectBlock(tr, pos).scrollIntoView())
  view.focus()
}

export function deleteBlock(editor: Editor) {
  const { state, view } = editor
  const selected = getSelectedBlock(state)
  if (!selected) return
  const tr = state.tr.delete(selected.pos, selected.pos + selected.node.nodeSize)
  if (tr.doc.childCount > 0) selectBlock(tr, positionOf(tr.doc, Math.min(selected.index, tr.doc.childCount - 1)))
  view.dispatch(tr)
  view.focus()
}

/** 선택한 블록의 속성을 바꾼다. 같은 위치를 다시 선택해 속성 패널이 유지되게 한다. */
export function updateBlockAttributes(editor: Editor, pos: number, attributes: Record<string, unknown>) {
  const { state, view } = editor
  const node = state.doc.nodeAt(pos)
  if (!node) return
  const tr = state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...attributes })
  if (node.isAtom) tr.setSelection(NodeSelection.create(tr.doc, pos))
  view.dispatch(tr)
}

/** 블록을 다른 형식으로 바꾼다(본문형 ↔ 목록형). */
export function replaceBlock(editor: Editor, pos: number, content: JSONContent) {
  const { state, view } = editor
  const node = state.doc.nodeAt(pos)
  if (!node) return
  const tr = state.tr.replaceWith(pos, pos + node.nodeSize, state.schema.nodeFromJSON(content))
  // 바뀐 블록 안에 커서를 두어 Enter 등 편집 키가 바로 동작하게 한다.
  tr.setSelection(Selection.near(tr.doc.resolve(pos + 1)))
  view.dispatch(tr)
  view.focus()
}

const paragraphsOf = (node: JSONContent): JSONContent[] => node.type === 'paragraph' ? [node] : (node.content ?? []).flatMap(paragraphsOf)

/** 본문형 텍스트와 목록형 텍스트를 서로 바꾼다. 문단 하나가 목록 항목 하나가 된다. */
export function convertTextBlock(node: JSONContent, to: { kind: 'text' } | { kind: 'list'; ordered: boolean }): JSONContent {
  const paragraphs = paragraphsOf(node)
  const safe = paragraphs.length ? paragraphs : [{ type: 'paragraph' }]
  const align = node.attrs?.align ?? 'left'
  if (to.kind === 'text') return { type: 'ssText', attrs: { align }, content: safe }
  return { type: 'ssList', attrs: { align, ordered: to.ordered }, content: safe.map((paragraph) => ({ type: 'listItem', content: [paragraph] })) }
}
