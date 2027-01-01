import { autofix } from './autofix';
import { projectWords, type StudioProject } from './model';

export const MANUSCRIPT_TYPES = '.docx,.txt,.xml,.booksane';
export interface Manuscript { source: StudioProject; formatted: StudioProject; fixes: number; backup: boolean }

/** Reads a visitor's file on their own device. Every error thrown here is safe to show. */
export async function openManuscript(file: File, title = ''): Promise<Manuscript> {
  if (!file.size) throw new Error('This file is empty. Choose a manuscript with text.');
  if (file.size > 20 * 1024 * 1024) throw new Error('This file exceeds 20 MB. Compress large images and try again.');
  if (!/\.(docx|xml|txt|booksane)$/i.test(file.name)) throw new Error('Choose a Word (.docx), text (.txt), BookSane XML or .booksane file.');
  let source: StudioProject;
  try {
    const { importFile } = await import('./import');
    source = { ...await importFile(file), id: crypto.randomUUID(), revision: 0, updatedAt: Date.now() };
  } catch { throw new Error('Could not read this manuscript. Check the file format and try saving a fresh copy.'); }
  const backup = /\.booksane$/i.test(file.name);
  if (!source.sections.length || (/\.txt$/i.test(file.name) && !projectWords(source))) throw new Error('No manuscript text found. Check your file and try again.');
  if (title && !backup) source.title = title;
  if (backup) return { source, formatted: source, fixes: 0, backup };
  const { project, report } = autofix(source);
  return { source, formatted: project, fixes: report.total, backup };
}
