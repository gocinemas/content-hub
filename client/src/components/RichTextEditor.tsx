import React, { useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

const BTN: React.CSSProperties = {
  padding: "4px 8px", borderRadius: 5, border: "1px solid #e5e7eb",
  background: "#fff", cursor: "pointer", fontSize: 13, lineHeight: 1,
  color: "#444", transition: "all .1s", display: "inline-flex", alignItems: "center", justifyContent: "center",
};
const BTN_ACTIVE: React.CSSProperties = { ...BTN, background: "#111", color: "#fff", borderColor: "#111" };
const DIV: React.CSSProperties = { width: 1, height: 18, background: "#e5e7eb", margin: "0 2px" };

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export default function RichTextEditor({ value, onChange, placeholder = "Write something…", minHeight = 140 }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate({ editor }) {
      const html = editor.isEmpty ? "" : editor.getHTML();
      onChange(html);
    },
  });

  const setLink = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("URL", prev || "https://");
    if (url === null) return;
    if (url === "") { editor.chain().focus().extendMarkRange("link").unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  const tb = (active: boolean): React.CSSProperties => active ? BTN_ACTIVE : BTN;

  return (
    <div style={{ border: "1px solid #d1d5db", borderRadius: 9, overflow: "hidden", background: "#fff" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 3, padding: "7px 10px", borderBottom: "1px solid #e5e7eb", background: "#fafafa", flexWrap: "wrap" }}>

        {/* Headings */}
        <button type="button" style={tb(editor.isActive("heading", { level: 2 }))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }}
          title="Heading 2">H2</button>
        <button type="button" style={tb(editor.isActive("heading", { level: 3 }))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 3 }).run(); }}
          title="Heading 3">H3</button>

        <div style={DIV} />

        {/* Inline marks */}
        <button type="button" style={tb(editor.isActive("bold"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
          title="Bold"><strong>B</strong></button>
        <button type="button" style={tb(editor.isActive("italic"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
          title="Italic"><em>I</em></button>
        <button type="button" style={tb(editor.isActive("strike"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleStrike().run(); }}
          title="Strikethrough"><s>S</s></button>
        <button type="button" style={tb(editor.isActive("link"))}
          onMouseDown={e => { e.preventDefault(); setLink(); }}
          title="Link">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </button>

        <div style={DIV} />

        {/* Lists */}
        <button type="button" style={tb(editor.isActive("bulletList"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }}
          title="Bullet list">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>
        </button>
        <button type="button" style={tb(editor.isActive("orderedList"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run(); }}
          title="Numbered list">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>
        </button>
        <button type="button" style={tb(editor.isActive("blockquote"))}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run(); }}
          title="Blockquote">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1zm12 0c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>
        </button>

        <div style={DIV} />

        {/* Undo / redo */}
        <button type="button" style={tb(false)}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().undo().run(); }}
          title="Undo" disabled={!editor.can().undo()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>
        </button>
        <button type="button" style={tb(false)}
          onMouseDown={e => { e.preventDefault(); editor.chain().focus().redo().run(); }}
          title="Redo" disabled={!editor.can().redo()}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>
        </button>
      </div>

      {/* Editor area */}
      <EditorContent editor={editor} style={{ minHeight }} />

      <style>{`
        .tiptap { outline: none; padding: 12px 14px; min-height: ${minHeight}px; font-size: 14px; line-height: 1.7; color: #111; }
        .tiptap p { margin: 0 0 .6em; }
        .tiptap p:last-child { margin-bottom: 0; }
        .tiptap h2 { font-size: 18px; font-weight: 800; margin: .8em 0 .4em; letter-spacing: -.2px; }
        .tiptap h3 { font-size: 15px; font-weight: 700; margin: .8em 0 .3em; }
        .tiptap ul, .tiptap ol { margin: .4em 0 .6em 1.2em; padding: 0; }
        .tiptap li { margin-bottom: .25em; }
        .tiptap blockquote { border-left: 3px solid #d1d5db; margin: .6em 0; padding: .3em 0 .3em .9em; color: #555; font-style: italic; }
        .tiptap strong { font-weight: 700; }
        .tiptap em { font-style: italic; }
        .tiptap s { text-decoration: line-through; }
        .tiptap a { color: #2563eb; text-decoration: underline; }
        .tiptap .is-editor-empty:first-child::before { content: attr(data-placeholder); color: #aaa; pointer-events: none; float: left; height: 0; }
      `}</style>
    </div>
  );
}
