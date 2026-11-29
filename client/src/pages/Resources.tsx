import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Search, Keyboard, DownloadCloud } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useSeo } from '../hooks/useSeo';
import KeyboardLayouts from './KeyboardLayouts';
import { AVAILABLE_LAYOUTS, KEYBOARD_DOWNLOADS, RESOURCE_PAGE_LINKS } from '../data/resources';

type Kind = 'keyboard-downloads' | 'keyboard-layouts';
const PAGE_INFO: Record<Kind, { title: string; description: string; keywords: string }> = {
  'keyboard-downloads': { title: 'Keyboard Downloads and Official Setup Guides | Typeoye', description: 'Find verified keyboard setup instructions for Windows, macOS, Android, and iOS. Go to official providers for built-in language keyboards.', keywords: 'keyboard downloads, language keyboard setup, keyboard for Windows, Gboard languages' },
  'keyboard-layouts': { title: 'Keyboard Layouts for English and Urdu | Typeoye', description: 'Explore accurate Windows English US, English UK and Typeoye Urdu Phonetic keyboard layouts. View complete key mappings and download printable charts.', keywords: 'keyboard layouts, English US keyboard, English UK keyboard, Urdu phonetic keyboard, keyboard chart' },
};
const CATEGORY_NAMES: Record<Kind, string> = { 'keyboard-downloads': 'Keyboard Downloads', 'keyboard-layouts': 'Keyboard Layouts' };
const fieldClass = 'w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/40';
const cardStyle = { backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' };

function ExternalLinkButton({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg,#4361EE,#7C3AED)' }}>{children}<ExternalLink size={15} /></a>;
}

function FilterBar({ query, setQuery, category, setCategory, categories }: { query: string; setQuery: (v: string) => void; category: string; setCategory: (v: string) => void; categories: string[] }) {
  return <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]"><label className="relative"><span className="sr-only">Search resources</span><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-secondary)' }} /><input className={fieldClass} style={{ ...cardStyle, paddingLeft: '2.75rem', color: 'var(--color-text-primary)' }} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resources…" /></label><label><span className="sr-only">Filter by category</span><select className={fieldClass} style={{ ...cardStyle, color: 'var(--color-text-primary)' }} value={category} onChange={(e) => setCategory(e.target.value)}><option value="All">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label></div>;
}

function RelatedResources() { return <aside className="mt-10 rounded-2xl border p-5" style={cardStyle}><h2 className="font-bold text-lg">Explore more Typeoye tools</h2><div className="mt-3 flex flex-wrap gap-3 text-sm">{RESOURCE_PAGE_LINKS.map((l) => <Link key={l.href} to={l.href} className="font-semibold text-blue-700 hover:underline">{l.label}</Link>)}<Link to="/test" className="font-semibold text-blue-700 hover:underline">Typing Test</Link><Link to="/practice" className="font-semibold text-blue-700 hover:underline">Practice typing</Link><Link to="/urdu-practice" className="font-semibold text-blue-700 hover:underline">Urdu Practice</Link></div></aside>; }

function DownloadPage() {
  const [query, setQuery] = useState(''); const [os, setOs] = useState('All'); const [type, setType] = useState('All');
  const osOptions = ['Windows', 'macOS', 'Android', 'iOS'];
  const records = KEYBOARD_DOWNLOADS.filter((item) => `${item.language} ${item.type} ${item.description}`.toLowerCase().includes(query.toLowerCase()) && (os === 'All' || (item.platforms as readonly string[]).includes(os)) && (type === 'All' || item.type === type));
  return <>
    <FilterBar query={query} setQuery={setQuery} category={os} setCategory={setOs} categories={osOptions} />
    <label className="mb-5 flex max-w-sm items-center gap-2 text-sm">Keyboard type<select className="rounded-lg border px-3 py-2" style={cardStyle} value={type} onChange={(e) => setType(e.target.value)}><option>All</option><option>Built-in keyboard</option><option>Mobile keyboard app</option></select></label>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{records.map((item) => <article key={item.id} className="rounded-2xl border p-5" style={cardStyle}><p className="text-xs font-bold uppercase tracking-wide text-blue-700">{item.platforms.join(' · ')}</p><h2 className="mt-2 text-xl font-bold">{item.language}</h2><p className="mt-2 text-sm leading-6" style={{ color: 'var(--color-text-secondary)' }}>{item.description}</p><p className="mt-3 text-xs">Keyboard type: {item.type} · Source: {item.provider}</p><div className="mt-4"><ExternalLinkButton href={item.url}>Official setup instructions</ExternalLinkButton></div></article>)}</div>
    {!records.length && <p role="status" className="rounded-xl border p-6 text-center" style={cardStyle}>No keyboard setup guides match those filters.</p>}
    <p className="mt-5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Language availability depends on your device and operating system. These links lead to provider instructions; Typeoye does not host keyboard installers. Language-specific records will be added after each source is verified.</p>
  </>;
}

function LayoutPage() { return <KeyboardLayouts />; }

export default function Resources({ kind }: { kind: Kind }) {
  const pathnameParts = window.location.pathname.split('/').filter(Boolean);
  const layoutDetail = kind === 'keyboard-layouts' && pathnameParts.length > 2;
  const layout = layoutDetail ? AVAILABLE_LAYOUTS.find((item) => item.id === pathnameParts[pathnameParts.length - 1]) : undefined;
  const heading = layoutDetail ? layout?.name ?? CATEGORY_NAMES[kind] : CATEGORY_NAMES[kind];
  const description = layoutDetail ? `Preview the complete ${heading} keyboard mapping and download a chart.` : PAGE_INFO[kind].description;
  const seoTitle = layoutDetail ? `${heading} | Keyboard Layout | Typeoye` : PAGE_INFO[kind].title;
  useSeo({ title: seoTitle, description, keywords: PAGE_INFO[kind].keywords, canonicalPath: layoutDetail ? window.location.pathname : `/resources/${kind}` });
  const headerIcon = kind === 'keyboard-layouts' ? Keyboard : DownloadCloud;
  return <PageWrapper title={heading} manageTitle={false} icon={headerIcon} descriptionAlignLeft compactHeader className="py-5 sm:py-6" description={description} fullWidth>
    <div className="mx-auto w-full max-w-7xl">
      <main>
        {kind === 'keyboard-downloads' && <DownloadPage />}
        {kind === 'keyboard-layouts' && <LayoutPage />}
        <RelatedResources />
      </main>
    </div>
  </PageWrapper>;
}
