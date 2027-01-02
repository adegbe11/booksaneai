import {notes} from './field-notes';
export const guides = [
 ['how-many-pages-is-50000-words','How many pages is 50,000 words?','See how a 50,000-word test manuscript filled three paperback sizes, then estimate your own page count from a sample chapter.'],
 ['book-margins','Book margins for KDP paperbacks','Look up the inside and outside margins for your page count and see how to avoid adding the gutter twice in Word.'],
 ['best-fonts-for-books','Which font should you use for a book?','Compare EB Garamond, Lora and Libre Baskerville on the same passage before choosing a font for your paperback.'],
 ['format-a-book-in-word','How to format a book in Microsoft Word','Use styles, mirrored margins and an automatic table of contents to make a paperback PDF from a Word manuscript.'],
 ['page-numbers-chapter-one','How to start page numbers on Chapter One','Keep your title page unnumbered and start at 1 on the first chapter in Word or BookSane. Fix a missing first number or an unexpected restart.'],
 ['paperback-cover','How to make a full paperback cover','Calculate the width of the back, spine and front for a 200-page paperback. Check your artwork against a printer template before uploading.'],
 ['epub-vs-pdf','EPUB vs PDF for self-publishing','Choose the right file for Kindle, a printed book or a proofreader. Learn how to test the same chapter on paper and on a phone.'],
 ['reduce-kdp-printing-costs','How to reduce KDP paperback printing costs','Compare two trim sizes and see how Amazon.com estimates change when a black-ink paperback crosses a pricing threshold.'],
 ...notes.map(([slug,title,summary])=>[slug,title,summary] as const),
] as const;
