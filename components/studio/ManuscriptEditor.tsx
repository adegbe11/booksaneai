'use client';
import {recall,remember} from '@/lib/studio/bookmark';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useEditor, useEditorState, EditorContent, type Editor } from '@tiptap/react';
import type { JSONContent } from '@tiptap/core';
import { ArrowLeftRight, Bold, Feather, ImagePlus, Italic, Mail, MessageCircle, MessageSquareText, Minus, Plus, Redo2, StickyNote, Superscript, Table2, Trash2, Undo2 } from 'lucide-react';
import { CALLOUT_TONES, studioExtensions } from '@/lib/studio/extensions';
import type { StudioSection } from '@/lib/studio/model';
import Menu from './Menu';

const KIND = { chapter: 'CHAPTER', part: 'PART', frontmatter: 'FRONT MATTER', backmatter: 'BACK MATTER' };
const TONES: Record<string, string> = { note: 'Note', tip: 'Tip', warning: 'Warning', quote: 'Pull quote' };

export function ManuscriptEditor({ projectId, chapterNumber, section, onTitle, onDocument, tools, onComment }: { projectId?:string; chapterNumber?:number; tools?: ReactNode; onComment?: () => void; section: StudioSection; onTitle: (title: string) => void; onDocument: (document: StudioSection['document']) => void }) {
  const imageRef = useRef<HTMLInputElement>(null);
  const editor = useEditor({ extensions: studioExtensions(), content: section.document as JSONContent, immediatelyRender: false, onUpdate: ({ editor }) => onDocument(editor.getJSON()), editorProps: { attributes: { class: 'manuscript-prose', 'aria-label': 'Chapter content' } } });
  useEffect(()=>{
    if(!editor||!projectId)return;
    const key=projectId+':write:'+section.id, pos=recall(key);
    const pane=editor.view.dom.closest('.manuscript-scroll');
    const frame=requestAnimationFrame(()=>{
      if(editor.isDestroyed)return;
      if(pos.cursor!=null){
        editor.commands.setTextSelection(Math.min(pos.cursor,editor.state.doc.content.size));
        if(!navigator.maxTouchPoints && document.activeElement===document.body)editor.view.focus();
      }
      if(pane)pane.scrollTop=pos.top||0;
    });
    const saveCursor=()=>remember(key,{cursor:editor.state.selection.head});
    const saveScroll=()=>remember(key,{top:pane?.scrollTop||0});
    editor.on('selectionUpdate',saveCursor);
    const flush=()=>{
      if(editor.isDestroyed||!editor.view.dom.contains(document.getSelection()?.anchorNode||null))return;
      const sel=document.getSelection()!;
      if(sel.focusNode&&editor.view.dom.contains(sel.focusNode))
        remember(key,{cursor:editor.view.posAtDOM(sel.focusNode,sel.focusOffset),top:pane?.scrollTop||0});
    };
    window.addEventListener('pagehide',flush);
    pane?.addEventListener('scroll',saveScroll);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('pagehide',flush);editor.off('selectionUpdate',saveCursor);pane?.removeEventListener('scroll',saveScroll)};
  },[editor,projectId,section.id]);
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({
    style: e?.isActive('bulletList') ? 'list' : e?.isActive('blockquote') ? 'quote' : e?.isActive('heading', { level: 2 }) ? 'heading' : e?.isActive('heading', { level: 3 }) ? 'minor' : 'body',
    bold: !!e?.isActive('bold'), italic: !!e?.isActive('italic'),
    undo: !!e?.can().undo(), redo: !!e?.can().redo(),
  }) });
  const run = (f: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => { if (editor) f(editor.chain().focus()).run(); };
  const tool = (label: string, icon: React.ReactNode, action: () => void, active = false, off = false) => <button type="button" title={label} aria-label={label} aria-pressed={active || undefined} className={active ? 'active' : ''} onClick={action} disabled={!editor || off}>{icon}</button>;
  const wrap = (type: 'callout' | 'verse' | 'letter') => editor?.isActive(type) ? run(c => c.lift(type)) : run(c => c.clearNodes().wrapIn(type));
  function setStyle(to: string) {
    const now = on?.style, boxed = now === 'list' || now === 'quote';
    if (to === now) return;
    run(c => {
      if (to === 'list') return c.clearNodes().toggleBulletList();
      if (to === 'quote') return c.clearNodes().toggleBlockquote();
      if (to === 'body') return boxed ? c.clearNodes() : c.setParagraph();
      return (boxed ? c.clearNodes() : c).setHeading({ level: to === 'minor' ? 3 : 2 });
    });
  }
  function pickImage(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { window.alert('Choose a PNG or JPEG image smaller than 5 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (!editor) return; const at = editor.state.selection.from; run(c => c.setImage({ src: String(reader.result), alt: '' })); let found = -1; editor.state.doc.nodesBetween(Math.max(0, at - 1), Math.min(editor.state.doc.content.size, at + 3), (n, pos) => { if (n.type.name === 'image') found = pos; }); if (found >= 0) editor.commands.setNodeSelection(found); };
    reader.readAsDataURL(file);
  }
  return <>
    <div className="writing-toolbar" role="toolbar" aria-label="Formatting">
      <select aria-label="Paragraph style" value={on?.style || 'body'} onChange={e => setStyle(e.target.value)}><option value="body">Body text</option><option value="heading">Subheading</option><option value="minor">Minor heading</option><option value="quote">Quote</option><option value="list">Bullet list</option></select>
      <div className="touch-marks">
      {tool('Bold', <Bold size={17}/>, () => run(c => c.toggleBold()), on?.bold)}
      {tool('Italic', <Italic size={17}/>, () => run(c => c.toggleItalic()), on?.italic)}
      </div>
      <Menu label="Insert" className="insert-trigger" disabled={!editor} trigger={<><Plus size={16}/>Insert</>} items={[
        { label: 'Scene break', icon: <Minus size={18}/>, run: () => run(c => c.setHorizontalRule()) },
        { label: 'Image', icon: <ImagePlus size={18}/>, run: () => imageRef.current?.click() },
        { label: 'Text message', icon: <MessageCircle size={18}/>, run: () => run(c => c.clearNodes().setNode('message', { from: 'them' })) },
        { label: 'Verse', icon: <Feather size={18}/>, run: () => wrap('verse') },
        { label: 'Letter', icon: <Mail size={18}/>, run: () => wrap('letter') },
        { label: 'Callout box', icon: <StickyNote size={18}/>, run: () => wrap('callout') },
        { label: 'Footnote', icon: <Superscript size={18}/>, run: () => { if (!editor) return; const at = editor.state.selection.from; run(c => c.insertContent({ type: 'footnote', attrs: { note: '' } })); editor.commands.setNodeSelection(at); } },
        { label: 'Table', icon: <Table2 size={18}/>, run: () => run(c => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true })) },
      ]}/>
      {(on?.undo || on?.redo) && <div className="undo-pair">{tool('Undo', <Undo2 size={17}/>, () => run(c => c.undo()), false, !on.undo)}{on.redo && tool('Redo', <Redo2 size={17}/>, () => run(c => c.redo()))}</div>}
      {tools && <div className="bar-end">{tools}</div>}
    </div>
    {editor && <SelectionBar editor={editor} bold={!!on?.bold} italic={!!on?.italic} comment={onComment}/>}
    {editor && <BlockSettings editor={editor}/>}
    <input type="file" accept="image/png,image/jpeg" ref={imageRef} hidden onChange={e => { pickImage(e.target.files?.[0]); e.target.value = ''; }}/>
    <div className="manuscript-scroll"><article className="manuscript-sheet"><div className="chapter-opening">
      <span className="folio-number">{section.kind==='chapter'?chapterNumber:KIND[section.kind]}</span>
      <div className="folio-heading" data-heading={section.title||'Untitled'}>
        <textarea rows={1} aria-label="Section title" placeholder="Untitled" className="section-title-input" value={section.title}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();if(editor){editor.commands.setTextSelection(1);editor.view.focus()}}}}
          onChange={e=>onTitle(e.target.value.replace(/[\r\n]+/g,' '))}/>
      </div>
      <div className="manuscript-rule"/>
    </div><EditorContent editor={editor}/></article></div>
  </>;
}

/** Bold, italic and comment, floating over the words being selected. Touch screens keep these in the bar, clear of the phone's own menu. */
function SelectionBar({ editor, bold, italic, comment }: { editor: Editor; bold: boolean; italic: boolean; comment?: () => void }) {
  const range = useEditorState({ editor, selector: ({ editor: e }) => {
    const { selection, doc } = e.state;
    return e.isFocused && !selection.empty && !('node' in selection) && doc.textBetween(selection.from, selection.to).trim() ? `${selection.from}-${selection.to}` : '';
  } });
  const [place, setPlace] = useState<{ left: number; top: number } | null>(null);
  useEffect(() => {
    if (!range) { setPlace(null); return; }
    const [from, to] = range.split('-').map(Number);
    let pressed = false;
    const put = () => {
      if (pressed) return;
      const a = editor.view.coordsAtPos(from), b = editor.view.coordsAtPos(to, -1), box = editor.view.dom.closest('.manuscript-scroll')?.getBoundingClientRect();
      const top = a.top - 54 < (box?.top || 0) + 4 ? b.bottom + 10 : a.top - 54;
      const hidden = !!box && (b.bottom < box.top || a.top > box.bottom);
      setPlace(hidden ? null : { left: Math.max(90, Math.min(innerWidth - 90, Math.abs(a.top - b.top) < 4 ? (a.left + b.right) / 2 : a.left + 60)), top: Math.max(8, Math.min(innerHeight - 56, top)) });
    };
    // Wait for the mouse to let go, so the bar never sits under a selection still being dragged.
    const down = () => { pressed = true; }, up = () => { pressed = false; put(); };
    const wait = setTimeout(put, 140);
    addEventListener('pointerdown', down, true); addEventListener('pointerup', up, true); addEventListener('scroll', put, true); addEventListener('resize', put);
    return () => { clearTimeout(wait); removeEventListener('pointerdown', down, true); removeEventListener('pointerup', up, true); removeEventListener('scroll', put, true); removeEventListener('resize', put); };
  }, [range, editor]);
  if (!range || !place) return null;
  const button = (label: string, icon: ReactNode, run: () => void, active?: boolean) => <button type="button" aria-label={label} title={label} aria-pressed={active} onMouseDown={e => e.preventDefault()} onClick={run}>{icon}</button>;
  return <div className="selection-bar" role="toolbar" aria-label="Selected words" style={place}>
    {button('Bold', <Bold size={17}/>, () => editor.chain().focus().toggleBold().run(), bold)}
    {button('Italic', <Italic size={17}/>, () => editor.chain().focus().toggleItalic().run(), italic)}
    {comment && button('Comment', <MessageSquareText size={17}/>, comment)}
  </div>;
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
