import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';

export const CALLOUT_TONES = ['note', 'tip', 'warning', 'quote'] as const;
export type CalloutTone = typeof CALLOUT_TONES[number];

/** A boxed panel for tips, notes and key points (nonfiction). */
export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'paragraph+',
  defining: true,
  addAttributes() { return { tone: { default: 'note', parseHTML: el => el.getAttribute('data-callout') || 'note' } }; },
  parseHTML() { return [{ tag: 'div[data-callout]' }]; },
  renderHTML({ node, HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { 'data-callout': node.attrs.tone, class: `callout callout-${node.attrs.tone}` }), 0]; },
});

/** A footnote: an inline marker that carries its own text. Print sets it at the foot of the page; ebooks link to it. */
export const Footnote = Node.create({
  name: 'footnote',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() { return { note: { default: '', parseHTML: el => el.getAttribute('data-footnote') || '' } }; },
  parseHTML() { return [{ tag: 'sup[data-footnote]' }]; },
  renderHTML({ node, HTMLAttributes }) { return ['sup', mergeAttributes(HTMLAttributes, { 'data-footnote': node.attrs.note, class: 'footnote-ref', title: node.attrs.note }), '✱']; },
});

/** A poem or lyric. Enter makes a new line; Enter on an empty line starts a new stanza. */
export const Verse = Node.create({
  name: 'verse', group: 'block', content: 'paragraph+', defining: true,
  parseHTML() { return [{ tag: 'div[data-verse]' }]; },
  renderHTML({ HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { 'data-verse': '', class: 'verse' }), 0]; },
  addKeyboardShortcuts() {
    return { Enter: () => {
      const { editor } = this;
      if (!editor.isActive('verse')) return false;
      const { $from, empty } = editor.state.selection;
      if (!empty) return false;
      if (!$from.parent.content.size) return editor.commands.liftEmptyBlock();
      if ($from.nodeBefore?.type.name === 'hardBreak') return editor.chain().deleteRange({ from: $from.pos - 1, to: $from.pos }).splitBlock().run();
      return editor.commands.setHardBreak();
    } };
  },
});

/** A letter, note or diary entry, set apart from the text around it. */
export const Letter = Node.create({
  name: 'letter', group: 'block', content: 'paragraph+', defining: true,
  parseHTML() { return [{ tag: 'div[data-letter]' }]; },
  renderHTML({ HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { 'data-letter': '', class: 'letter' }), 0]; },
});

/** One text message. Enter answers from the other side; Enter on an empty message returns to the story. */
export const Message = Node.create({
  name: 'message', group: 'block', content: 'inline*', defining: true,
  addAttributes() {
    return {
      from: { default: 'them', parseHTML: el => el.getAttribute('data-message') === 'me' ? 'me' : 'them', renderHTML: a => ({ 'data-message': a.from }) },
      name: { default: '', parseHTML: el => (el.getAttribute('data-name') || '').slice(0, 80), renderHTML: a => a.name ? { 'data-name': a.name } : {} },
    };
  },
  parseHTML() { return [{ tag: 'div[data-message]' }]; },
  renderHTML({ node, HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { class: `msg msg-${node.attrs.from}` }), 0]; },
  addKeyboardShortcuts() {
    return { Enter: () => {
      const { editor } = this;
      const { $from } = editor.state.selection;
      if ($from.parent.type.name !== 'message') return false;
      if (!$from.parent.content.size) return editor.commands.setParagraph();
      return editor.chain().splitBlock().setNode('message', { from: $from.parent.attrs.from === 'me' ? 'them' : 'me', name: '' }).run();
    } };
  },
});

const Picture = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: '', parseHTML: el => (el.getAttribute('data-caption') || '').slice(0, 500), renderHTML: a => a.caption ? { 'data-caption': a.caption } : {} },
      layout: { default: 'normal', parseHTML: el => el.getAttribute('data-layout') === 'full' ? 'full' : 'normal', renderHTML: a => a.layout === 'full' ? { 'data-layout': 'full' } : {} },
    };
  },
  renderHTML({ HTMLAttributes }) { return ['figure', { class: `picture${HTMLAttributes['data-layout'] ? ' whole-page' : ''}`, 'data-caption': HTMLAttributes['data-caption'] || '' }, ['img', HTMLAttributes]]; },
});

export function studioExtensions() {
  return [StarterKit.configure({ heading: { levels: [2, 3] } }), Table.configure({ resizable: false }), TableRow, TableCell, TableHeader, Picture.configure({ allowBase64: true }), TextAlign.configure({ types: ['heading', 'paragraph'] }), Callout, Footnote, Verse, Letter, Message];
}
