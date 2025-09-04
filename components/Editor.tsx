
"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import { Wand2, Scissors, Table as TableIcon, Check, X } from "lucide-react";

type Props = {};
export type EditorHandle = { insertText: (s: string) => void };

const DEFAULT_CONTENT = `
<h1>Welcome 👋</h1>
<p>This is a live collaborative editor demo with AI-powered edits.</p>
<p>Try selecting this paragraph and choose an action like <strong>Shorten</strong>, <strong>Lengthen</strong>, or <strong>Fix Grammar</strong> from the floating toolbar.</p>
`;

function useSelectionRect() {
  const [rect, setRect] = useState<DOMRect | null>(null);
  useEffect(() => {
    const handler = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setRect(null);
        return;
      }
      const range = sel.getRangeAt(0);
      const r = range.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) setRect(r);
      else setRect(null);
    };
    document.addEventListener("selectionchange", handler);
    window.addEventListener("resize", handler);
    return () => {
      document.removeEventListener("selectionchange", handler);
      window.removeEventListener("resize", handler);
    };
  }, []);
  return rect;
}

const actions = [
  { key: "shorten", label: "Shorten" },
  { key: "lengthen", label: "Lengthen" },
  { key: "grammar", label: "Fix Grammar" },
  { key: "improve", label: "Improve Writing" },
  { key: "table", label: "Convert to Table" },
] as const;

export default React.forwardRef<EditorHandle, Props>(function Editor(_, ref) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Start typing…" }),
      Table.configure({ resizable: false }),
      TableRow, TableHeader, TableCell
    ],
    content: DEFAULT_CONTENT,
    editorProps: {
      attributes: { class: "prose max-w-none p-4 focus:outline-none tiptap" }
    }
  });

  useImperativeHandle(ref, () => ({
    insertText: (s: string) => {
      editor?.commands.insertContent(s);
    }
  }), [editor]);

  const rect = useSelectionRect();
  const [preview, setPreview] = useState<{ original: string; suggestion: string } | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  async function runAiEdit(kind: string) {
    if (!editor) return;
    const sel = editor.state.selection;
    const { from, to } = sel;
    const original = editor.state.doc.textBetween(from, to, "\n");
    if (!original) return;

    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "edit", action: kind, text: original })
    });
    const data = await res.json();
    setPreview({ original, suggestion: data.suggestion || "" });
  }

  function confirmReplace() {
    if (!editor || !preview) return;
    editor.chain().focus().deleteSelection().insertContent(preview.suggestion).run();
    setPreview(null);
  }

  function cancelPreview() {
    setPreview(null);
  }

  // Position toolbar
  const toolbarStyle: React.CSSProperties = rect ? {
    top: rect.top + window.scrollY - 44,
    left: rect.left + window.scrollX + rect.width / 2 - 160 / 2,
    width: 160
  } : { display: "none" };

  return (
    <div className="relative h-full">
      <EditorContent editor={editor} className="h-full" />

      <div ref={toolbarRef} className="selection-toolbar" style={toolbarStyle}>
        <div className="flex items-center gap-1">
          <button className="px-2 py-1 text-xs border rounded" onClick={()=>runAiEdit("shorten")}>Shorten</button>
          <button className="px-2 py-1 text-xs border rounded" onClick={()=>runAiEdit("lengthen")}>Lengthen</button>
          <button className="px-2 py-1 text-xs border rounded" onClick={()=>runAiEdit("grammar")}>Grammar</button>
          <button className="px-2 py-1 text-xs border rounded" onClick={()=>runAiEdit("improve")}>Improve</button>
          <button className="px-2 py-1 text-xs border rounded" onClick={()=>runAiEdit("table")}>Table</button>
        </div>
      </div>

      {preview && (
        <div className="preview-backdrop">
          <div className="preview-modal">
            <div className="p-3 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4" />
                <span className="font-medium">AI Suggestion</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 text-sm border rounded-lg" onClick={cancelPreview}>
                  <X className="inline w-4 h-4 mr-1" /> Cancel
                </button>
                <button className="px-3 py-1.5 text-sm border rounded-lg bg-black text-white" onClick={confirmReplace}>
                  <Check className="inline w-4 h-4 mr-1" /> Confirm
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 divide-x">
              <div className="p-4">
                <div className="text-xs font-medium text-gray-500 mb-2">Original</div>
                <div className="whitespace-pre-wrap">{preview.original}</div>
              </div>
              <div className="p-4 bg-gray-50/50">
                <div className="text-xs font-medium text-gray-500 mb-2">AI Suggestion</div>
                <div className="whitespace-pre-wrap">{preview.suggestion}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
