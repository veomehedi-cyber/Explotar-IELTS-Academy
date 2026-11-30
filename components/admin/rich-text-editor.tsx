"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Quote, Redo2, Underline as UnderlineIcon, Undo2, Unlink,
} from "lucide-react";
import { uploadToMedia } from "./media-upload";

/** Rich text editor for blog posts. Submits the HTML under `name` (cleaned again on the server). */
export function RichTextEditor({ name, defaultValue, invalid }: { name: string; defaultValue: string; invalid?: boolean }) {
  const [html, setHtml] = useState(defaultValue);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
    ],
    content: defaultValue,
    editorProps: {
      attributes: {
        class: "rich-content min-h-[320px] px-4 py-3 outline-none",
        "aria-label": "Article",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className={`overflow-hidden rounded-lg border bg-white ${invalid ? "border-rose-400" : "border-slate-300"} focus-within:border-primary focus-within:ring-2 focus-within:ring-rose-100`}>
      <input type="hidden" name={name} value={html} />
      {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b bg-slate-50" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const Btn = ({ onClick, active, label, children, disabled }: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-md transition disabled:opacity-40 lg:h-9 lg:w-9 ${active ? "bg-rose-100 text-primary" : "text-slate-600 hover:bg-slate-200"}`}
    >
      {children}
    </button>
  );

  function setLink() {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address (https://…)", prev ?? "https://");
    if (url === null) return;
    if (url === "" || url === "https://") return void editor.chain().focus().unsetLink().run();
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  async function addImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const src = await uploadToMedia(file, "blog");
      const alt = window.prompt("Describe the image (for screen readers and Google):", "") ?? "";
      editor.chain().focus().setImage({ src, alt }).run();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const i = 17;
  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-1.5 py-1" role="toolbar" aria-label="Formatting">
      <Btn label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={i} /></Btn>
      <Btn label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={i} /></Btn>
      <Btn label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon size={i} /></Btn>
      <span className="mx-1 h-5 w-px bg-slate-300" />
      <Btn label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={i} /></Btn>
      <Btn label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={i} /></Btn>
      <Btn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={i} /></Btn>
      <Btn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={i} /></Btn>
      <Btn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={i} /></Btn>
      <Btn label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus size={i} /></Btn>
      <span className="mx-1 h-5 w-px bg-slate-300" />
      <Btn label="Add link" active={editor.isActive("link")} onClick={setLink}><Link2 size={i} /></Btn>
      <Btn label="Remove link" disabled={!editor.isActive("link")} onClick={() => editor.chain().focus().unsetLink().run()}><Unlink size={i} /></Btn>
      <Btn label="Insert image" disabled={uploading} onClick={() => fileInput.current?.click()}>
        {uploading ? <Loader2 size={i} className="animate-spin" /> : <ImagePlus size={i} />}
      </Btn>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => addImage(e.target.files?.[0])} />
      <span className="mx-1 h-5 w-px bg-slate-300" />
      <Btn label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={i} /></Btn>
      <Btn label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={i} /></Btn>
    </div>
  );
}
