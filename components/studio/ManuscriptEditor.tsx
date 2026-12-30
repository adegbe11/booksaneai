'use client';
import { useRef } from 'react';
import { useEditor, useEditorState, EditorContent, type Editor } from '@tiptap/react';
import type { JSONContent } from '@tiptap/core';
import { ArrowLeftRight, Bold, Feather, ImagePlus, Italic, List, Mail, MessageCircle, Minus, Plus, Quote, Redo2, StickyNote, Superscript, Table2, Trash2, Undo2 } from 'lucide-react';
import { CALLOUT_TONES, studioExtensions } from '@/lib/studio/extensions';
import type { StudioSection } from '@/lib/studio/model';
import Menu from './Menu';

const KIND = { chapter: 'CHAPTER', part: 'PART', frontmatter: 'FRONT MATTER', backmatter: 'BACK MATTER' };
const TONES: Record<string, string> = { note: 'Note', tip: 'Tip', warning: 'Warning', quote: 'Pull quote' };

export function ManuscriptEditor({ section, onTitle, onDocument }: { section: StudioSection; onTitle: (title: string) => void; onDocument: (document: StudioSection['document']) => void }) {
  const imageRef = useRef<HTMLInputElement>(null);
  const editor = useEditor({ extensions: studioExtensions(), content: section.document as JSONContent, immediatelyRender: false, onUpdate: ({ editor }) => onDocument(editor.getJSON()), editorProps: { attributes: { class: 'manuscript-prose', 'aria-label': 'Chapter content' } } });
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({
    style: e?.isActive('heading', { level: 2 }) ? 'heading' : e?.isActive('heading', { level: 3 }) ? 'minor' : 'body',
    bold: !!e?.isActive('bold'), italic: !!e?.isActive('italic'), list: !!e?.isActive('bulletList'), quote: !!e?.isActive('blockquote'),
    undo: !!e?.can().undo(), redo: !!e?.can().redo(),
  }) });
  const run = (f: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => { if (editor) f(editor.chain().focus()).run(); };
  const tool = (label: string, icon: React.ReactNode, action: () => void, active = false, off = false) => <button type="button" title={label} aria-label={label} aria-pressed={active || undefined} className={active ? 'active' : ''} onClick={action} disabled={!editor || off}>{icon}</button>;
  const wrap = (type: 'callout' | 'verse' | 'letter') => editor?.isActive(type) ? run(c => c.lift(type)) : run(c => c.clearNodes().wrapIn(type));
  function pickImage(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { window.alert('Choose a PNG or JPEG image smaller than 5 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (!editor) return; const at = editor.state.selection.from; run(c => c.setImage({ src: String(reader.result), alt: '' })); let found = -1; editor.state.doc.nodesBetween(Math.max(0, at - 1), Math.min(editor.state.doc.content.size, at + 3), (n, pos) => { if (n.type.name === 'image') found = pos; }); if (found >= 0) editor.commands.setNodeSelection(found); };
    reader.readAsDataURL(file);
  }
  return <>
    <div className="writing-toolbar" role="toolbar" aria-label="Formatting">
      <select aria-label="Paragraph style" value={on?.style || 'body'} onChange={e => run(c => e.target.value === 'body' ? c.setParagraph() : c.setHeading({ level: e.target.value === 'minor' ? 3 : 2 }))}><option value="body">Body text</option><option value="heading">Subheading</option><option value="minor">Minor heading</option></select>
      <span/>
      {tool('Bold', <Bold size={17}/>, () => run(c => c.toggleBold()), on?.bold)}
      {tool('Italic', <Italic size={17}/>, () => run(c => c.toggleItalic()), on?.italic)}
      {tool('Bullet list', <List size={18}/>, () => run(c => c.toggleBulletList()), on?.list)}
      {tool('Quote', <Quote size={17}/>, () => run(c => c.toggleBlockquote()), on?.quote)}
      <span/>
      <Menu label="Insert" className="insert-trigger" disabled={!editor} trigger={<><Plus size={16}/>Insert</>} items={[
        { label: 'Scene break', hint: 'A pause between scenes', icon: <Minus size={18}/>, run: () => run(c => c.setHorizontalRule()) },
        { label: 'Image', hint: 'In the text or on its own page', icon: <ImagePlus size={18}/>, run: () => imageRef.current?.click() },
        { label: 'Text message', hint: 'A phone conversation', icon: <MessageCircle size={18}/>, run: () => run(c => c.clearNodes().setNode('message', { from: 'them' })) },
        { label: 'Verse', hint: 'Poems and song lyrics, line by line', icon: <Feather size={18}/>, run: () => wrap('verse') },
        { label: 'Letter', hint: 'A letter, note or diary entry', icon: <Mail size={18}/>, run: () => wrap('letter') },
        { label: 'Callout box', hint: 'A tip, note or warning', icon: <StickyNote size={18}/>, run: () => wrap('callout') },
        { label: 'Footnote', hint: 'Small print at the foot of the page', icon: <Superscript size={18}/>, run: () => { if (!editor) return; const at = editor.state.selection.from; run(c => c.insertContent({ type: 'footnote', attrs: { note: '' } })); editor.commands.setNodeSelection(at); } },
        { label: 'Table', hint: 'Three columns to start', icon: <Table2 size={18}/>, run: () => run(c => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true })) },
      ]}/>
      <span/>
      {tool('Undo', <Undo2 size={17}/>, () => run(c => c.undo()), false, !on?.undo)}
      {tool('Redo', <Redo2 size={17}/>, () => run(c => c.redo()), false, !on?.redo)}
    </div>
    {editor && <BlockSettings editor={editor}/>}
    <input type="file" accept="image/png,image/jpeg" ref={imageRef} hidden onChange={e => { pickImage(e.target.files?.[0]); e.target.value = ''; }}/>
    <div className="manuscript-scroll"><article className="manuscript-sheet"><span className="eyebrow">{KIND[section.kind]}</span><input aria-label="Section title" className="section-title-input" value={section.title} onChange={e => onTitle(e.target.value)}/><div className="manuscript-rule"/><EditorContent editor={editor}/><span className="end-mark">✦</span></article></div>
  </>;
}

/** Settings for whatever is selected: an image, a footnote, a text message, a callout or a table. */
function BlockSettings({ editor }: { editor: Editor }) {
  const now = useEditorState({ editor, selector: ({ editor: e }) => {
    const type = (['image', 'footnote', 'message', 'callout', 'verse', 'letter', 'table'] as const).find(t => e.isActive(t));
    return type ? { type, attrs: { ...e.getAttributes(type) } as Record<string, string | undefined> } : null;
  } });
  if (!now) return null;
  const { type, attrs } = now;
  // Typing in these fields must not pull focus back into the manuscript.
  const set = (next: Record<string, string>) => {
    const { selection } = editor.state, held = 'node' in selection ? selection.from : -1;
    const change = editor.chain().updateAttributes(type, next);
    // Changing an image or footnote replaces it, which would drop the selection and close this panel.
    (held < 0 ? change : change.setNodeSelection(held)).run();
  };
  const field = (label: string, key: string, max: number, placeholder: string) => <label className="grow"><span>{label}</span><input value={attrs[key] || ''} maxLength={max} placeholder={placeholder} onChange={e => set({ [key]: e.target.value })}/></label>;
  const remove = <button type="button" className="block-remove" onClick={() => editor.chain().focus().deleteSelection().run()}><Trash2 size={15}/>Remove</button>;
  return <div className="block-settings" role="group" aria-label="Selected item">
    {type === 'image' && <>{field('Description', 'alt', 500, 'What the picture shows')}{field('Caption', 'caption', 500, 'Optional')}<label><span>Size</span><select value={attrs.layout === 'full' ? 'full' : 'normal'} onChange={e => set({ layout: e.target.value })}><option value="normal">In the text</option><option value="full">Whole page</option></select></label>{remove}</>}
    {type === 'footnote' && <>{field('Footnote', 'note', 4000, 'Write the note')}{remove}</>}
    {type === 'message' && <><label className="grow"><span>Sender</span><input value={attrs.name || ''} maxLength={80} placeholder="Name, optional" onChange={e => set({ name: e.target.value })}/></label><button type="button" onClick={() => set({ from: attrs.from === 'me' ? 'them' : 'me' })}><ArrowLeftRight size={15}/>Switch side</button><button type="button" onClick={() => editor.chain().focus().setParagraph().run()}>Back to text</button></>}
    {type === 'callout' && <><label><span>Callout</span><select value={attrs.tone || 'note'} onChange={e => set({ tone: e.target.value })}>{CALLOUT_TONES.map(t => <option key={t} value={t}>{TONES[t]}</option>)}</select></label><button type="button" onClick={() => editor.chain().focus().lift('callout').run()}>Back to text</button></>}
    {(type === 'verse' || type === 'letter') && <><p>{type === 'verse' ? 'Verse. Press Enter for a new line, twice for a new stanza.' : 'Letter. Set apart from the text around it.'}</p><button type="button" onClick={() => editor.chain().focus().lift(type).run()}>Back to text</button></>}
    {type === 'table' && <><button type="button" onClick={() => editor.chain().focus().addRowAfter().run()}>Add row</button><button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()}>Add column</button><button type="button" onClick={() => editor.chain().focus().deleteRow().run()}>Delete row</button><button type="button" onClick={() => editor.chain().focus().deleteColumn().run()}>Delete column</button><button type="button" className="block-remove" onClick={() => editor.chain().focus().deleteTable().run()}><Trash2 size={15}/>Delete table</button></>}
  </div>;
}