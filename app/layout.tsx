import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({ src: '../public/fonts/sans.woff2', variable: '--font-inter', display: 'swap' });
const playfair = localFont({ src: '../public/fonts/serif.woff2', variable: '--font-playfair', display: 'swap' });
const garamond = localFont({ src: '../public/fonts/serif.woff2', variable: '--font-garamond', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.booksane.com'),
  authors: [{ name: 'Collins Asein', url: 'https://collinsasein.com/books' }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${garamond.variable}`} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
