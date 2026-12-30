import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import './tools.css';

/** The bar shared by the library's companion pages, so they all read as one product. */
export default function ToolHeader({ href = '/editor', label = 'Open library' }: { href?: string; label?: string }) {
  return <header className="toolBar"><Link href="/"><BookOpen size={24}/>BookSane</Link><Link href={href}>{label} <ArrowRight size={15}/></Link></header>;
}