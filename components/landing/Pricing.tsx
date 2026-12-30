import Link from 'next/link';

export default function Pricing() {
  return <section id="pricing" className="section">
    <div className="container">
      <h2>Free for every author</h2>
      <p>Format your book, check the manuscript and export PDF and EPUB files for free.</p>
      <Link href="/compare">Format a book →</Link>
    </div>
  </section>;
}
