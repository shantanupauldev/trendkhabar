import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Youtube from '@tiptap/extension-youtube'
import { CharacterCount, Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useRef, useState } from 'react'

export function RichEditor({
  value,
  onChange,
  onUpload,
  lang,
}: {
  value: string
  onChange: (html: string) => void
  onUpload: (file: File) => Promise<string>
  lang: string
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      Placeholder.configure({ placeholder: 'Write the story here…' }),
      CharacterCount,
    ],
    content: value,
    editorProps: {
      attributes: { class: 'prose-news min-h-[460px] px-5 py-4 outline-none', lang },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  })

  if (!editor) return <div className="min-h-[520px] rounded-md border border-slate-300 bg-slate-50" />

  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
      <Toolbar editor={editor} onUpload={onUpload} />
      <EditorContent editor={editor} />
      <WordCount editor={editor} />
    </div>
  )
}

function Toolbar({ editor, onUpload }: { editor: Editor; onUpload: (file: File) => Promise<string> }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      link: e.isActive('link'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      block: e.isActive('heading', { level: 2 })
        ? 'h2'
        : e.isActive('heading', { level: 3 })
          ? 'h3'
          : e.isActive('heading', { level: 4 })
            ? 'h4'
            : 'p',
      align: (['center', 'right', 'justify'] as const).find((a) => e.isActive({ textAlign: a })) ?? 'left',
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const chain = () => editor.chain().focus()

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = prompt('Link URL (use /hi/news/… for TrendKhabar stories). Leave empty to remove.', prev ?? 'https://')
    if (url === null) return
    if (!url.trim() || url === 'https://') chain().extendMarkRange('link').unsetLink().run()
    else chain().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  const addImage = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    try {
      const src = await onUpload(file)
      const alt = prompt('Describe the image (alt text, good for SEO):', '') ?? ''
      chain().setImage({ src, alt }).run()
    } catch (e) {
      alert((e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const addVideo = () => {
    const url = prompt('YouTube video URL')
    if (url) chain().setYoutubeVideo({ src: url }).run()
  }

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
      <select
        aria-label="Text style"
        className="mr-1 rounded border border-slate-300 bg-white px-2 py-1 text-sm"
        value={s.block}
        onChange={(e) => {
          const v = e.target.value
          if (v === 'p') chain().setParagraph().run()
          else chain().toggleHeading({ level: Number(v.slice(1)) as 2 | 3 | 4 }).run()
        }}
      >
        <option value="p">Paragraph</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="h4">Heading 4</option>
      </select>
      <Tool label="Bold (Ctrl+B)" active={s.bold} onClick={() => chain().toggleBold().run()}>
        <b>B</b>
      </Tool>
      <Tool label="Italic (Ctrl+I)" active={s.italic} onClick={() => chain().toggleItalic().run()}>
        <i className="font-serif">I</i>
      </Tool>
      <Tool label="Underline (Ctrl+U)" active={s.underline} onClick={() => chain().toggleUnderline().run()}>
        <u>U</u>
      </Tool>
      <Tool label="Strikethrough" active={s.strike} onClick={() => chain().toggleStrike().run()}>
        <s>S</s>
      </Tool>
      <Sep />
      <Tool label="Link" active={s.link} onClick={setLink}>
        🔗
      </Tool>
      <Tool label="Bullet list" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>
        •≡
      </Tool>
      <Tool label="Numbered list" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
        1.
      </Tool>
      <Tool label="Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
        ❝
      </Tool>
      <Tool label="Divider" onClick={() => chain().setHorizontalRule().run()}>
        ―
      </Tool>
      <Sep />
      {(['left', 'center', 'right', 'justify'] as const).map((a) => (
        <Tool key={a} label={`Align ${a}`} active={s.align === a} onClick={() => chain().setTextAlign(a).run()}>
          <AlignIcon align={a} />
        </Tool>
      ))}
      <Sep />
      <Tool label="Insert image" onClick={() => fileRef.current?.click()}>
        {uploading ? '…' : '🖼'}
      </Tool>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => {
          addImage(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <Tool label="Embed YouTube video" onClick={addVideo}>
        ▶
      </Tool>
      <Sep />
      <Tool label="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()}>
        ⌫
      </Tool>
      <Tool label="Undo (Ctrl+Z)" disabled={!s.canUndo} onClick={() => chain().undo().run()}>
        ↶
      </Tool>
      <Tool label="Redo (Ctrl+Shift+Z)" disabled={!s.canRedo} onClick={() => chain().redo().run()}>
        ↷
      </Tool>
    </div>
  )
}

function WordCount({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor: e }) => e.storage.characterCount.words() as number })
  return (
    <div className="border-t border-slate-100 px-4 py-1.5 text-right text-xs text-slate-500">
      {words} words · ~{Math.max(1, Math.round(words / 200))} min read
    </div>
  )
}

function Tool({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded px-1.5 text-sm transition disabled:opacity-30 ${
        active ? 'bg-navy text-white' : 'text-slate-700 hover:bg-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

const Sep = () => <span className="mx-1 h-5 w-px bg-slate-300" />

function AlignIcon({ align }: { align: 'left' | 'center' | 'right' | 'justify' }) {
  const lines = {
    left: [16, 10, 14, 8],
    center: [16, 10, 14, 8],
    right: [16, 10, 14, 8],
    justify: [16, 16, 16, 16],
  }[align]
  return (
    <svg viewBox="0 0 18 14" className="h-3.5 w-4" aria-hidden="true">
      {lines.map((w, i) => {
        const x = align === 'center' ? (18 - w) / 2 : align === 'right' ? 18 - w : 1
        return <rect key={w * 10 + i} x={x} y={i * 3.6} width={w} height="1.8" rx="0.9" fill="currentColor" />
      })}
    </svg>
  )
}
