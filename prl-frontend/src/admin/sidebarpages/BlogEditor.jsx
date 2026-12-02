import { useEffect } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Youtube from "@tiptap/extension-youtube";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import "../../styles/blog-content.css";

export default function BlogEditor({ value, document, onChange, disabled }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TextStyleKit, TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }), Image,
      TableKit.configure({ table: { resizable: true } }),
      TaskList, TaskItem.configure({ nested: true }), Subscript, Superscript,
      Youtube.configure({ nocookie: true }), CharacterCount,
      Placeholder.configure({ placeholder: "Write your blog content…" }),
    ],
    content: document || value || "",
    onUpdate: ({ editor }) => onChange(editor.getHTML(), editor.getJSON(), editor.isEmpty),
    editorProps: { attributes: { class: "blog-content min-h-72 p-4 outline-none", "aria-label": "Blog content" } },
  });
  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(document || value || "", { emitUpdate: false });
    }
  }, [editor, value, document]);
  useEffect(() => { editor?.setEditable(!disabled); }, [editor, disabled]);
  const state = useEditorState({ editor, selector: ({ editor }) => editor ? {
    json: editor.getJSON(), characters: editor.storage.characterCount.characters(),
    words: editor.storage.characterCount.words(),
  } : null });
  if (!editor) return null;

  const button = (label, command, active, enabled = true) => (
    <button key={label} type="button" title={label} aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled || !enabled} onClick={command}
      className={`rounded border px-2 py-1 text-sm disabled:opacity-40 ${active ? "bg-violet-600 text-white" : "bg-white hover:bg-violet-100"}`}>
      {label}
    </button>
  );
  const toggle = (label, name, command) => button(label, () => editor.chain().focus()[command]().run(), editor.isActive(name));
  const insertUrl = (kind) => {
    const url = window.prompt(`${kind} URL (https://…)`, kind === "Link" ? editor.getAttributes("link").href || "" : "");
    if (url === null) return;
    if (!url.trim() && kind === "Link") return editor.chain().focus().extendMarkRange("link").unsetLink().run();
    if (!/^https?:\/\//i.test(url.trim())) return window.alert("Enter a valid http:// or https:// URL.");
    if (kind === "Link") editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
    if (kind === "Image") editor.chain().focus().setImage({ src: url.trim(), alt: window.prompt("Image description", "") || "" }).run();
    if (kind === "YouTube") editor.chain().focus().setYoutubeVideo({ src: url.trim() }).run();
  };
  return (
    <div className="md:col-span-2 overflow-hidden rounded-lg border-2 border-gray-200">
      <div role="toolbar" aria-label="Blog formatting" className="flex flex-wrap items-center gap-2 border-b bg-gray-50 p-3">
        <select aria-label="Paragraph style" disabled={disabled} className="rounded border p-1"
          value={editor.isActive("heading") ? editor.getAttributes("heading").level : "paragraph"}
          onChange={(e) => e.target.value === "paragraph" ? editor.chain().focus().setParagraph().run() : editor.chain().focus().toggleHeading({ level: Number(e.target.value) }).run()}>
          <option value="paragraph">Paragraph</option>
          {[1, 2, 3, 4, 5, 6].map(level => <option key={level} value={level}>Heading {level}</option>)}
        </select>
        <select aria-label="Font family" disabled={disabled} className="rounded border p-1" value={editor.getAttributes("textStyle").fontFamily || ""}
          onChange={e => e.target.value ? editor.chain().focus().setFontFamily(e.target.value).run() : editor.chain().focus().unsetFontFamily().run()}>
          <option value="">Default font</option>{["Arial", "Georgia", "Times New Roman", "Verdana", "monospace"].map(font => <option key={font}>{font}</option>)}
        </select>
        <select aria-label="Font size" disabled={disabled} className="rounded border p-1" value={editor.getAttributes("textStyle").fontSize || ""}
          onChange={e => e.target.value ? editor.chain().focus().setFontSize(e.target.value).run() : editor.chain().focus().unsetFontSize().run()}>
          <option value="">Default size</option>{[12, 14, 16, 18, 24, 32, 48].map(size => <option key={size} value={`${size}px`}>{size}px</option>)}
        </select>
        {toggle("Bold", "bold", "toggleBold")}{toggle("Italic", "italic", "toggleItalic")}
        {toggle("Underline", "underline", "toggleUnderline")}{toggle("Strike", "strike", "toggleStrike")}
        {toggle("Subscript", "subscript", "toggleSubscript")}{toggle("Superscript", "superscript", "toggleSuperscript")}
        <label className="flex items-center gap-1 text-sm">Color<input aria-label="Text color" type="color" disabled={disabled} value={editor.getAttributes("textStyle").color || "#000000"} onChange={e => editor.chain().focus().setColor(e.target.value).run()} /></label>
        <label className="flex items-center gap-1 text-sm">Highlight<input aria-label="Highlight color" type="color" disabled={disabled} value={editor.getAttributes("highlight").color || "#ffff00"} onChange={e => editor.chain().focus().setHighlight({ color: e.target.value }).run()} /></label>
        {button("Remove highlight", () => editor.chain().focus().unsetHighlight().run())}
        {["left", "center", "right", "justify"].map(align => button(align, () => editor.chain().focus().setTextAlign(align).run(), editor.isActive({ textAlign: align })))}
        {toggle("Bullets", "bulletList", "toggleBulletList")}{toggle("Numbered list", "orderedList", "toggleOrderedList")}
        {toggle("Checklist", "taskList", "toggleTaskList")}
        {button("Indent", () => editor.chain().focus().sinkListItem(editor.isActive("taskItem") ? "taskItem" : "listItem").run())}
        {button("Outdent", () => editor.chain().focus().liftListItem(editor.isActive("taskItem") ? "taskItem" : "listItem").run())}
        {toggle("Quote", "blockquote", "toggleBlockquote")}{toggle("Inline code", "code", "toggleCode")}{toggle("Code block", "codeBlock", "toggleCodeBlock")}
        {button("Divider", () => editor.chain().focus().setHorizontalRule().run())}
        {button("Link", () => insertUrl("Link"), editor.isActive("link"))}
        {button("Unlink", () => editor.chain().focus().unsetLink().run())}
        {button("Image", () => insertUrl("Image"))}{button("YouTube", () => insertUrl("YouTube"))}
        {button("Insert table", () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}
        {editor.isActive("table") && [
          ["Add row", "addRowAfter"], ["Delete row", "deleteRow"], ["Add column", "addColumnAfter"],
          ["Delete column", "deleteColumn"], ["Merge cells", "mergeCells"], ["Split cell", "splitCell"],
          ["Header row", "toggleHeaderRow"], ["Header column", "toggleHeaderColumn"], ["Delete table", "deleteTable"],
        ].map(([label, command]) => button(label, () => editor.chain().focus()[command]().run()))}
        {button("Clear formatting", () => editor.chain().focus().unsetAllMarks().clearNodes().run())}
        {button("Undo", () => editor.chain().focus().undo().run(), undefined, editor.can().undo())}
        {button("Redo", () => editor.chain().focus().redo().run(), undefined, editor.can().redo())}
      </div>
      <EditorContent editor={editor} />
      <div className="border-t px-3 py-2 text-xs text-gray-500">{state?.words || 0} words · {state?.characters || 0} characters</div>
    </div>
  );
}
