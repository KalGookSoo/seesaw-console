import { EditorContent, useEditor } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { useEffect, useRef } from 'react'

type ArticleHtmlEditorProps = {
  initialContent: string
  label: string
  disabled?: boolean
  onChange: (html: string) => void
  /** 새로 넣은 이미지. 저장할 때 blob: 주소 순서대로 inlineImages로 보낸다. */
  onImageAdd: (blobUrl: string, file: File) => void
}

const IMAGE_TYPES = 'image/jpeg,image/png,image/gif,image/webp'

function ToolbarButton({ editor, label, active, disabled, onClick, children }: { editor: Editor | null; label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className={`article-editor-tool${active ? ' is-active' : ''}`} aria-label={label} title={label} aria-pressed={active} disabled={!editor || disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>{children}</button>
}

/** 정적 컨텐츠 게시글 본문 편집기. 결과는 서버(ArticleHtmlSanitizer)가 다시 정제한다. */
export function ArticleHtmlEditor({ initialContent, label, disabled = false, onChange, onImageAdd }: ArticleHtmlEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false, autolink: true, defaultProtocol: 'https' } }), Image],
    content: initialContent,
    editable: !disabled,
    immediatelyRender: true,
    editorProps: { attributes: { class: 'article-editor-content', 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? '' : current.getHTML()),
  })
  useEffect(() => { editor?.setEditable(!disabled) }, [editor, disabled])
  function addImages(files: FileList | null) {
    if (!editor || !files) return
    for (const file of Array.from(files)) {
      if (!IMAGE_TYPES.split(',').includes(file.type)) continue
      const url = URL.createObjectURL(file)
      onImageAdd(url, file)
      editor.chain().focus().setImage({ src: url, alt: file.name }).run()
    }
    if (fileRef.current) fileRef.current.value = ''
  }
  function toggleLink() {
    if (!editor) return
    if (editor.isActive('link')) { editor.chain().focus().unsetLink().run(); return }
    const href = window.prompt('링크 주소를 입력해 주세요.', 'https://')
    if (href && /^(https?:\/\/|mailto:|tel:|\/)/i.test(href.trim())) editor.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run()
  }
  const is = (name: string, attrs?: Record<string, unknown>) => editor?.isActive(name, attrs) ?? false
  return <div className={`article-editor${disabled ? ' is-disabled' : ''}`}>
    <div className="article-editor-toolbar" role="toolbar" aria-label="본문 서식">
      <ToolbarButton editor={editor} disabled={disabled} label="제목 2" active={is('heading', { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="제목 3" active={is('heading', { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>H3</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="굵게" active={is('bold')} onClick={() => editor?.chain().focus().toggleBold().run()}><strong>B</strong></ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="기울임" active={is('italic')} onClick={() => editor?.chain().focus().toggleItalic().run()}><em>I</em></ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="밑줄" active={is('underline')} onClick={() => editor?.chain().focus().toggleUnderline().run()}><u>U</u></ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="글머리 목록" active={is('bulletList')} onClick={() => editor?.chain().focus().toggleBulletList().run()}>•</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="번호 목록" active={is('orderedList')} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1.</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="인용" active={is('blockquote')} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>“</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label={is('link') ? '링크 해제' : '링크'} active={is('link')} onClick={toggleLink}>🔗</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="이미지 넣기" onClick={() => fileRef.current?.click()}>🖼</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="구분선" onClick={() => editor?.chain().focus().setHorizontalRule().run()}>―</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="되돌리기" onClick={() => editor?.chain().focus().undo().run()}>↶</ToolbarButton>
      <ToolbarButton editor={editor} disabled={disabled} label="다시 실행" onClick={() => editor?.chain().focus().redo().run()}>↷</ToolbarButton>
      <input ref={fileRef} type="file" accept={IMAGE_TYPES} multiple hidden onChange={(event) => addImages(event.target.files)} />
    </div>
    <EditorContent editor={editor} />
  </div>
}
