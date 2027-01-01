'use client';
import { useEffect, useState } from 'react';
import { Check, MessageSquareText, Trash2, Undo2, X } from 'lucide-react';
import type { BookComment } from '@/lib/studio/comments';
import type { StudioSection } from '@/lib/studio/model';

const NAME = 'booksane.commenter';

/** Selects the first place in the manuscript that reads like the quoted words. */
function showQuote(quote: string) {
  const prose = document.querySelector('.manuscript-prose');
  if (!prose) return;
  const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT), nodes: Text[] = [];
  let text = '';
  while (walker.nextNode()) { nodes.push(walker.currentNode as Text); text += (walker.currentNode as Text).data; }
  const at = text.indexOf(quote);
  if (at < 0) return;
  const spot = (n: number): [Text, number] => { for (const t of nodes) { if (n <= t.data.length) return [t, n]; n -= t.data.length; } return [nodes[nodes.length - 1], 0]; };
  const range = document.createRange();
  range.setStart(...spot(at)); range.setEnd(...spot(at + quote.length));
  const chosen = getSelection(); chosen?.removeAllRanges(); chosen?.addRange(range);
  range.startContainer.parentElement?.scrollIntoView({ block: 'center' });
}

export default function Comments({ comments = [], sections, sectionId, author, select, change }: {
  comments?: BookComment[]; sections: StudioSection[]; sectionId: string; author?: string; select: (id: string) => void; change: (next: BookComment[]) => void;
}) {
  const [text, setText] = useState('');
  const [quote, setQuote] = useState('');
  const [name, setName] = useState('');
  const [all, setAll] = useState(false);
  useEffect(() => { try { setName(localStorage.getItem(NAME) || author || ''); } catch { setName(author || ''); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setQuote(''); }, [sectionId]);
  useEffect(() => {
    // Remember what was selected in the manuscript, because clicking into the comment box clears it.
    const watch = () => { const s = getSelection(); const node = s?.anchorNode; const el = node instanceof Element ? node : node?.parentElement; if (s && !s.isCollapsed && el?.closest('.manuscript-prose')) setQuote(s.toString().split('\n')[0].trim().slice(0, 300)); };
    watch();
    document.addEventListener('selectionchange', watch);
    return () => document.removeEventListener('selectionchange', watch);
  }, []);
  const open = comments.filter(c => !c.done);
  const listed = (all ? comments : open).slice().sort((a, b) => sections.findIndex(s => s.id === a.sectionId) - sections.findIndex(s => s.id === b.sectionId) || a.at - b.at);
  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const who = name.trim() || 'Reader';
    try { localStorage.setItem(NAME, who); } catch {}
    change([...comments, { id: crypto.randomUUID(), sectionId, author: who, text: text.trim(), ...(quote ? { quote } : {}), at: Date.now() }]);
    setText(''); setQuote('');
  }
  return <div className="comments">
    <form onSubmit={add}>
      {quote && <blockquote><span>{quote}</span><button type="button" aria-label="Comment on the whole section instead" onClick={() => setQuote('')}><X size={14}/></button></blockquote>}
      <textarea aria-label="Comment" rows={3} maxLength={4000} placeholder={quote ? 'Say something about these words' : 'Select words in the chapter, or comment on all of it'} value={text} onChange={e => setText(e.target.value)}/>
      <div className="comment-sign"><input aria-label="Your name" placeholder="Your name" maxLength={120} value={name} onChange={e => setName(e.target.value)}/><button className="primary" disabled={!text.trim()}>Comment</button></div>
    </form>
    {!listed.length && <p className="comments-empty"><MessageSquareText size={20}/>{comments.length ? 'Every comment is resolved.' : 'No comments yet. They stay out of your printed book and ebook.'}</p>}
    <ul>{listed.map(c => { const where = sections.find(s => s.id === c.sectionId); return <li key={c.id} className={c.done ? 'done' : ''}>
      <div className="comment-head"><strong>{c.author}</strong><time dateTime={new Date(c.at).toISOString()}>{new Date(c.at).toLocaleDateString([], { day: 'numeric', month: 'short' })}</time></div>
      <button type="button" className="comment-where" disabled={!where} onClick={() => { select(c.sectionId); if (c.quote) setTimeout(() => showQuote(c.quote!), 250); }}>{where?.title || 'Deleted section'}{c.quote && <q>{c.quote}</q>}</button>
      <p>{c.text}</p>
      <div className="comment-actions"><button type="button" onClick={() => change(comments.map(x => x.id === c.id ? { ...x, done: !x.done } : x))}>{c.done ? <><Undo2 size={14}/>Reopen</> : <><Check size={14}/>Resolve</>}</button><button type="button" aria-label={`Delete comment by ${c.author}`} onClick={() => change(comments.filter(x => x.id !== c.id))}><Trash2 size={14}/></button></div>
    </li>; })}</ul>
    {comments.length > open.length && <button type="button" className="comments-toggle" onClick={() => setAll(!all)}>{all ? 'Hide resolved' : `Show ${comments.length - open.length} resolved`}</button>}
  </div>;
}