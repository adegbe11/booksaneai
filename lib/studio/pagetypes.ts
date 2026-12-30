import { newSection, textDocument, type SectionKind, type StudioProject, type StudioSection } from './model';

/** The pages a published book is made of. Titles matter: they decide how the page is set (see `pageRole` and `unnumberedHeading`). */
export interface PageType { title: string; hint: string; kind: SectionKind }
export type PageGroup = 'frontmatter' | 'body' | 'backmatter';

const list = (kind: SectionKind, rows: [string, string][]): PageType[] => rows.map(([title, hint]) => ({ kind, title, hint }));
export const PAGE_TYPES: Record<PageGroup, PageType[]> = {
  frontmatter: list('frontmatter', [
    ['Half title', 'Your title alone, before the title page'],
    ['Praise for this book', 'Quotes from reviews and readers'],
    ['Copyright', 'Filled in with your name and the year'],
    ['Dedication', 'A short line, centred on its own page'],
    ['Epigraph', 'A quotation that opens the book'],
    ['Foreword', 'Written by someone else'],
    ['Preface', 'How the book came to be'],
    ['Author’s note', 'A word to the reader'],
    ['Content note', 'Themes readers may want to know about'],
    ['Cast of characters', 'Who is who'],
    ['Timeline', 'Dates and events'],
  ]),
  body: [
    ...list('part', [['Part', 'A divider page that groups chapters']]),
    ...list('chapter', [
      ['Introduction', 'Opens a nonfiction book, without a number'],
      ['Prologue', 'Before chapter one, without a number'],
      ['Interlude', 'Between chapters, without a number'],
      ['Epilogue', 'After the last chapter, without a number'],
    ]),
  ],
  backmatter: list('backmatter', [
    ['Afterword', 'Closing thoughts'],
    ['Acknowledgments', 'Thank the people who helped'],
    ['About the author', 'A short biography'],
    ['Discussion questions', 'For book clubs'],
    ['An excerpt from my next book', 'A taste of what comes next'],
    ['Appendix', 'Extra material'],
    ['Glossary', 'Words and their meanings'],
    ['Bibliography', 'Sources you used'],
    ['Resources', 'Where to learn more'],
    ['Permissions', 'Credits for quoted work and images'],
  ]),
};

/** A new page of this type. Only the copyright page starts with words, because its wording is standard. */
export function pageOfType(type: PageType, project: StudioProject): StudioSection {
  if (type.kind === 'part') return newSection('part', `Part ${project.sections.filter(s => s.kind === 'part').length + 1}`);
  const section = newSection(type.kind, type.title);
  if (type.title === 'Copyright') section.document = textDocument(`Copyright © ${new Date().getFullYear()}${project.author.trim() ? ' ' + project.author.trim() : ''}\n\nAll rights reserved. No part of this book may be reproduced in any form without written permission, except for brief quotations in a review.`);
  return section;
}

/** Puts a new page where a printer would: prologue first, epilogue last, everything else at the end of its group. */
export function placePage(sections: StudioSection[], section: StudioSection): StudioSection[] {
  const rank = (s: StudioSection) => s.kind === 'frontmatter' ? 0 : s.kind === 'backmatter' ? 2 : 1;
  const next = [...sections];
  let at = next.findIndex(s => rank(s) > rank(section));
  if (section.kind === 'chapter' && /^(prologue|introduction)$/i.test(section.title)) at = next.findIndex(s => rank(s) >= 1);
  if (section.kind === 'frontmatter' && /^half title$/i.test(section.title)) at = 0;
  next.splice(at < 0 ? next.length : at, 0, section);
  return next;
}