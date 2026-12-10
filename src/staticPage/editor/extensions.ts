import { Extension } from '@tiptap/core'
import type { Extensions } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { PageDocument, blockNodes } from './blocks'
import { getSelectedBlock } from './operations'

/** 선택한 블록에 표시 class를 붙인다. 게시 HTML에는 남지 않는다. */
const SelectedBlockHighlight = Extension.create({
  name: 'selectedBlockHighlight',
  addProseMirrorPlugins: () => [new Plugin({
    key: new PluginKey('selectedBlockHighlight'),
    props: {
      decorations(state) {
        const selected = getSelectedBlock(state)
        return selected ? DecorationSet.create(state.doc, [Decoration.node(selected.pos, selected.pos + selected.node.nodeSize, { class: 'is-selected-block' })]) : DecorationSet.empty
      },
      // 편집 중에는 블록 안의 링크를 열지 않는다.
      handleDOMEvents: { click: (_view, event) => { if (event.target instanceof Element && event.target.closest('a')) event.preventDefault(); return false } },
    },
  })],
})

export function createExtensions(): Extensions {
  return [
    StarterKit.configure({
      document: false, heading: false, blockquote: false, codeBlock: false, code: false, horizontalRule: false, trailingNode: false,
      link: { openOnClick: false, autolink: true, protocols: ['http', 'https', 'mailto', 'tel'], HTMLAttributes: { rel: null, target: null } },
    }),
    PageDocument,
    Table.configure({ resizable: false }),
    TableRow, TableHeader, TableCell,
    ...blockNodes,
    SelectedBlockHighlight,
  ]
}
