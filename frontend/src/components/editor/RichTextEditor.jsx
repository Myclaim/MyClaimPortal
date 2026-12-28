/*
 * Word-style text box: headings, font, size, bold/italic, colours, alignment,
 * lists, tables, links and pictures. Built on TipTap; gives back HTML.
 *
 *   value          starting HTML
 *   onChange(html) '' when the box is empty
 *   uploadImage    async (File) => picture URL
 */
import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import Highlight from '@tiptap/extension-highlight';
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, AlignJustify, Quote, Minus,
  Link as LinkIcon, Unlink, Image as ImageIcon, Table as TableIcon, Undo2, Redo2, Eraser, Highlighter, Baseline, Indent as IndentIncrease, Outdent as IndentDecrease, Loader2,
} from 'lucide-react';
import '../../pages/landing/shared/richText.css';
import './richTextEditor.css';

const SIZES = [10, 12, 14, 16, 17, 18, 20, 24, 28, 32, 36, 48, 60, 72];
const FONTS = [['', 'Default font'], ['Arial, sans-serif', 'Arial'], ['Georgia, serif', 'Georgia'], ['"Times New Roman", serif', 'Times New Roman'], ['Verdana, sans-serif', 'Verdana'], ['"Courier New", monospace', 'Courier New']];
const HEADING_SIZE = { 1: 32, 2: 26, 3: 21, 4: 18 };
const EXTENSIONS = [
  StarterKit.configure({ heading: { levels: [1, 2, 3, 4] }, link: { openOnClick: false, defaultProtocol: 'https' } }),
  TextStyleKit,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Image,
  TableKit.configure({ table: { resizable: true } }),
];

function Btn({ on, label, children, ...rest }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={on === undefined ? undefined : !!on} className={`rte-btn${on ? ' on' : ''}`} onMouseDown={(e) => e.preventDefault()} {...rest}>
      {children}
    </button>
  );
}

export default function RichTextEditor({ value, onChange, uploadImage }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [link, setLink] = useState(null); // text of the open "add link" box
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: value || '',
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor: ed }) => onChange(ed.isEmpty ? '' : ed.getHTML()),
    editorProps: { attributes: { class: 'mci-rich rte-area', 'aria-label': 'Full article', role: 'textbox', 'aria-multiline': 'true' } },
  });
  if (!editor) return null;

  const run = () => editor.chain().focus();
  const level = [1, 2, 3, 4].find((n) => editor.isActive('heading', { level: n }));
  const style = editor.getAttributes('textStyle');
  const size = parseInt(style.fontSize, 10) || HEADING_SIZE[level] || 17;
  const setSize = (n) => run().setFontSize(`${n}px`).run();
  const grow = () => setSize(SIZES.find((n) => n > size) || SIZES[SIZES.length - 1]);
  const shrink = () => setSize([...SIZES].reverse().find((n) => n < size) || SIZES[0]);
  const inTable = editor.isActive('table');

  const applyLink = () => {
    const url = link.trim();
    setLink(null);
    if (!url) { run().extendMarkRange('link').unsetLink().run(); return; }
    const href = /^(https?:\/\/|mailto:|tel:)/i.test(url) ? url : `https://${url}`;
    if (editor.state.selection.empty && !editor.isActive('link')) run().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href } }] }).run();
    else run().extendMarkRange('link').setLink({ href }).run();
  };
  const addPicture = async (file) => {
    if (!file) return;
    setBusy(true); setMsg('');
    try { run().setImage({ src: await uploadImage(file) }).run(); } catch (e) { setMsg(e.response?.data?.message || e.message || 'The image could not be added.'); }
    setBusy(false);
  };

  return (
    <div className="rte">
      <div className="rte-bar" role="toolbar" aria-label="Text formatting">
        <Btn label="Undo" disabled={!editor.can().undo()} onClick={() => run().undo().run()}><Undo2 size={16} /></Btn>
        <Btn label="Redo" disabled={!editor.can().redo()} onClick={() => run().redo().run()}><Redo2 size={16} /></Btn>
        <i className="rte-sep" />
        <select aria-label="Text style" value={level || 0} onChange={(e) => { const n = +e.target.value; if (n) run().setHeading({ level: n }).run(); else run().setParagraph().run(); }}>
          <option value={0}>Normal text</option><option value={1}>Title</option><option value={2}>Heading</option><option value={3}>Sub-heading</option><option value={4}>Small heading</option>
        </select>
        <select aria-label="Font" value={FONTS.some(([v]) => v === style.fontFamily) ? style.fontFamily : ''} onChange={(e) => (e.target.value ? run().setFontFamily(e.target.value).run() : run().unsetFontFamily().run())}>
          {FONTS.map(([v, l]) => <option key={l} value={v}>{l}</option>)}
        </select>
        <Btn label="Smaller text" onClick={shrink}><b style={{ fontSize: 12 }}>A−</b></Btn>
        <select aria-label="Font size" value={size} onChange={(e) => setSize(+e.target.value)}>
          {[...new Set([...SIZES, size])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <Btn label="Bigger text" onClick={grow}><b style={{ fontSize: 16 }}>A+</b></Btn>
        <i className="rte-sep" />
        <Btn label="Bold" on={editor.isActive('bold')} onClick={() => run().toggleBold().run()}><Bold size={16} /></Btn>
        <Btn label="Italic" on={editor.isActive('italic')} onClick={() => run().toggleItalic().run()}><Italic size={16} /></Btn>
        <Btn label="Underline" on={editor.isActive('underline')} onClick={() => run().toggleUnderline().run()}><Underline size={16} /></Btn>
        <Btn label="Strikethrough" on={editor.isActive('strike')} onClick={() => run().toggleStrike().run()}><Strikethrough size={16} /></Btn>
        <label className="rte-btn rte-color" title="Text colour"><Baseline size={16} /><span style={{ background: style.color || '#2B3A33' }} />
          <input type="color" aria-label="Text colour" value={/^#[0-9a-f]{6}$/i.test(style.color || '') ? style.color : '#2b3a33'} onChange={(e) => editor.chain().setColor(e.target.value).run()} />
        </label>
        <Btn label="Highlight" on={editor.isActive('highlight')} onClick={() => run().toggleHighlight({ color: '#fff3a3' }).run()}><Highlighter size={16} /></Btn>
        <Btn label="Clear formatting" onClick={() => run().unsetAllMarks().clearNodes().run()}><Eraser size={16} /></Btn>
        <i className="rte-sep" />
        <Btn label="Bullet list" on={editor.isActive('bulletList')} onClick={() => run().toggleBulletList().run()}><List size={16} /></Btn>
        <Btn label="Numbered list" on={editor.isActive('orderedList')} onClick={() => run().toggleOrderedList().run()}><ListOrdered size={16} /></Btn>
        <Btn label="Decrease indent" disabled={!editor.can().liftListItem('listItem')} onClick={() => run().liftListItem('listItem').run()}><IndentDecrease size={16} /></Btn>
        <Btn label="Increase indent" disabled={!editor.can().sinkListItem('listItem')} onClick={() => run().sinkListItem('listItem').run()}><IndentIncrease size={16} /></Btn>
        <i className="rte-sep" />
        {[['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight], ['justify', AlignJustify]].map(([a, Icon]) => (
          <Btn key={a} label={`Align ${a}`} on={editor.isActive({ textAlign: a })} onClick={() => run().setTextAlign(a).run()}><Icon size={16} /></Btn>
        ))}
        <i className="rte-sep" />
        <Btn label="Add link" on={editor.isActive('link')} onClick={() => setLink(editor.getAttributes('link').href || '')}><LinkIcon size={16} /></Btn>
        {editor.isActive('link') && <Btn label="Remove link" onClick={() => run().extendMarkRange('link').unsetLink().run()}><Unlink size={16} /></Btn>}
        <Btn label="Add picture" disabled={busy} onClick={() => fileRef.current.click()}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}</Btn>
        <Btn label="Insert table" disabled={inTable} onClick={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon size={16} /></Btn>
        <Btn label="Quote" on={editor.isActive('blockquote')} onClick={() => run().toggleBlockquote().run()}><Quote size={16} /></Btn>
        <Btn label="Horizontal line" onClick={() => run().setHorizontalRule().run()}><Minus size={16} /></Btn>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { addPicture(e.target.files[0]); e.target.value = ''; }} />
      </div>
      {inTable && (
        <div className="rte-bar rte-sub" role="toolbar" aria-label="Table">
          <span>Table:</span>
          {[['+ Row', 'addRowAfter'], ['− Row', 'deleteRow'], ['+ Column', 'addColumnAfter'], ['− Column', 'deleteColumn'], ['Merge / split cells', 'mergeOrSplit'], ['Header row', 'toggleHeaderRow'], ['Delete table', 'deleteTable']].map(([l, c]) => (
            <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run()[c]().run()}>{l}</button>
          ))}
        </div>
      )}
      {link !== null && (
        <div className="rte-bar rte-sub">
          <input autoFocus value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste a link, e.g. https://…" aria-label="Link address"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') { e.stopPropagation(); setLink(null); } }} />
          <button type="button" onClick={applyLink}>Apply</button><button type="button" onClick={() => setLink(null)}>Cancel</button>
        </div>
      )}
      {msg && <p className="rte-msg" role="alert">{msg}</p>}
      <EditorContent editor={editor} />
    </div>
  );
}
