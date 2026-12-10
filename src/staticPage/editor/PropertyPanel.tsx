import type { Editor } from '@tiptap/core'
import './blockProperties'
import type { SelectedBlock } from './operations'
import { blockNames, propertyEditors } from './registry'
import type { ImageRequest } from './registry'
import { updateBlockAttributes } from './operations'

export function PropertyPanel({ editor, block, requestImages }: { editor: Editor; block: SelectedBlock | null; requestImages: (request: ImageRequest) => void }) {
  if (!block) return <aside className="sp-panel" aria-label="블록 속성"><h3 className="sp-panel-title">속성</h3><p className="sp-panel-empty">캔버스에서 블록을 선택하면 속성을 바꿀 수 있습니다.</p></aside>
  const name = block.node.type.name
  const render = propertyEditors[name]
  return <aside className="sp-panel" aria-label="블록 속성"><h3 className="sp-panel-title">{blockNames[name] ?? '블록'} 속성</h3>
    {render ? render({ editor, block, requestImages, set: (attributes) => updateBlockAttributes(editor, block.pos, attributes) }) : <p className="sp-panel-empty">바꿀 수 있는 속성이 없습니다.</p>}
  </aside>
}
