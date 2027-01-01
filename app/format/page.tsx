import FormatBook from './FormatBook';

const title = 'Format My Book Free: Word to Print PDF and EPUB | BookSane';
const description = 'Choose your Word file and see your own book as real printed pages. Pick a style, then make a PDF for print and an EPUB ebook. Free, with no account.';

export const metadata = {
 title, description,
 alternates: {canonical: '/format'},
 openGraph: {title, description, url: '/format', siteName: 'BookSane', images: ['/site/design.webp']}
};
export default function Page(){ return <FormatBook/>; }
