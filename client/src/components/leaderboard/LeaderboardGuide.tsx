import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, ChevronDown, Gauge, Keyboard, LineChart, RefreshCw, Target, Trophy } from 'lucide-react';
import type { BlogPost } from '../../data/blog';
import { useJsonLd } from '../../hooks/useJsonLd';
import './LeaderboardGuide.css';

const EXPLORE = [
  [Keyboard, 'Typing Test', 'Check your speed and accuracy in a timed passage.', '/test'],
  [Target, 'Typing Practice', 'Build control with focused typing exercises.', '/practice'],
  [BookOpen, 'Learn Typing', 'Develop your skills through structured lessons.', '/lessons'],
  [LineChart, 'Typing Progress', 'Review your recorded activity and results.', '/progress'],
] as const;
const STEPS = [
  ['Sign in and take a test', 'Complete a typing test while signed in. Completed games can qualify too.'],
  ['Meet the accuracy threshold', 'Your saved result must meet the board’s minimum accuracy.'],
  ['Check your position', 'Select the period containing your result to see your rank.'],
] as const;

function RankingIllustration() {
  return <svg className="lbg-art" viewBox="0 0 320 250" aria-hidden="true">
    <defs>
      <linearGradient id="lbg-screen" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#7188ed" /><stop offset="1" stopColor="#4c46b7" /></linearGradient>
      <linearGradient id="lbg-cup" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff0ae" /><stop offset=".5" stopColor="#f5c65e" /><stop offset="1" stopColor="#d49433" /></linearGradient>
      <linearGradient id="lbg-board" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f4f6ff" /><stop offset="1" stopColor="#c7d1ff" /></linearGradient>
    </defs>
    <circle cx="163" cy="118" r="102" fill="#8394f2" opacity=".13" />
    <circle cx="163" cy="118" r="86" fill="none" stroke="#8595ed" strokeWidth="1" opacity=".35" />
    <ellipse cx="163" cy="225" rx="127" ry="11" fill="#5157a6" opacity=".14" />
    <g transform="rotate(5 213 83)">
      <rect x="146" y="27" width="137" height="99" rx="12" fill="#353e98" opacity=".2" />
      <rect x="142" y="22" width="137" height="99" rx="12" fill="url(#lbg-screen)" />
      <rect x="149" y="29" width="123" height="85" rx="7" fill="#f0f3ff" />
      <path d="M158 96h104M158 79h104M158 62h104" stroke="#d5dcfa" strokeWidth="1.5" />
      <path d="M160 92l22-14 18 5 20-22 17 5 24-23" stroke="#5169d9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M252 43h10v10" stroke="#5169d9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
    <g transform="rotate(-7 102 124)">
      <path d="M77 89H58v12c0 17 12 26 26 27M121 89h19v12c0 17-12 26-26 27" stroke="#c28a30" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M72 81h54l-4 31c-2 15-13 25-23 25s-22-10-24-25z" fill="url(#lbg-cup)" stroke="#cf9638" strokeWidth="2" />
      <path d="M96 135h7v19h-7z" fill="#d99e39" />
      <rect x="82" y="151" width="36" height="8" rx="3" fill="#e4aa48" />
      <rect x="78" y="159" width="44" height="9" rx="3" fill="#7258c0" />
      <path d="M99 92l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff2b5" stroke="#cb9134" />
    </g>
    <g transform="rotate(-3 169 193)">
      <rect x="45" y="176" width="234" height="38" rx="8" fill="#4650ad" />
      <rect x="45" y="171" width="234" height="37" rx="8" fill="url(#lbg-board)" stroke="#8996e6" strokeWidth="2" />
      {Array.from({ length: 2 }, (_, row) => Array.from({ length: 12 }, (_, col) =>
        <rect key={`${row}-${col}`} x={54 + col * 18} y={177 + row * 10} width="13" height="7" rx="2" fill="#8193e5" />))}
      <rect x="107" y="197" width="111" height="6" rx="2" fill="#8193e5" />
    </g>
    <path d="M38 65v12m-6-6h12M289 145v10m-5-5h10" stroke="#8492e7" strokeWidth="2.5" strokeLinecap="round" />
  </svg>;
}

function AboutPanel() {
  return <section className="lbg-about">
    <div className="lbg-about-copy">
      <span className="lbg-eyebrow"><Trophy size={15} /> Leaderboard guide</span>
      <h2>About the Typing Leaderboard</h2>
      <p>Each typist appears once per period with their fastest qualifying result. English and Urdu test and game results share this board.</p>
      <ul className="lbg-facts">
        <li><Gauge size={18} /><span><b>Speed</b> WPM reflects correctly typed words per elapsed minute.</span></li>
        <li><Target size={18} /><span><b>Accuracy</b> The share of attempted words typed correctly.</span></li>
        <li><CalendarDays size={18} /><span><b>Periods</b> Today, week and month use UTC calendar boundaries. All Time includes every date.</span></li>
      </ul>
    </div>
    <RankingIllustration />
  </section>;
}

function JoinPanel({ threshold }: { threshold: string }) {
  return <section className="lbg-join">
    <header><span><Trophy size={19} /></span><h2>How to Join the Leaderboard</h2></header>
    <div className="lbg-join-body">
      <ol>{STEPS.map(([title, description], i) => <li key={title}>
        <span className="lbg-step">{i + 1}</span>
        <div><h3>{title}</h3><p>{i === 1 ? `Your saved result must meet ${threshold}.` : description}</p></div>
      </li>)}</ol>
      <Link to="/test">Take a Typing Test <ArrowRight size={17} /></Link>
    </div>
  </section>;
}

function BlogFallback() {
  return <div className="lbg-blog-fallback" aria-hidden="true"><BookOpen size={42} /><Keyboard size={27} /></div>;
}

function BlogCard({ post }: { post: BlogPost }) {
  const [failed, setFailed] = useState(false);
  const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(post.publishedAt));
  return <article className="lbg-blog-card">
    <Link to={`/blog/${post.slug}`} className="lbg-blog-link">
      <div className="lbg-blog-image">{post.image && !failed
        ? <img src={post.image} alt={post.imageAlt || ''} loading="lazy" onError={() => setFailed(true)} />
        : <BlogFallback />}</div>
      <div className="lbg-blog-copy">
        <time dateTime={post.publishedAt}><CalendarDays size={14} />{date}</time>
        <h3>{post.title}</h3>
        {post.description && <p>{post.description}</p>}
        <span className="lbg-read">Read article <ArrowRight size={16} /></span>
      </div>
    </Link>
  </article>;
}

function LatestBlogs() {
  const [posts, setPosts] = useState<BlogPost[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    import('../../data/blog').then(({ POSTS }) => {
      const latest = POSTS.filter((post) => /typing|typist|wpm|keyboard/i.test(post.title)
        && Number.isFinite(Date.parse(post.publishedAt)) && Date.parse(post.publishedAt) <= Date.now())
        .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 3);
      if (active) setPosts(latest);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);
  return <section className="lbg-blogs">
    <div className="lbg-heading"><div><span className="lbg-eyebrow"><BookOpen size={15} /> Reading list</span><h2>Latest Blogs</h2></div>
      <Link to="/blog" className="lbg-all">View All Blogs <ArrowRight size={16} /></Link></div>
    {error ? <div className="lbg-status">Blog posts could not be loaded. <button onClick={() => { setError(false); setPosts(null); setAttempt((n) => n + 1); }}><RefreshCw size={15} /> Retry</button></div>
      : !posts ? <p className="lbg-status" role="status">Loading blog posts…</p>
      : posts.length === 0 ? <p className="lbg-status">No typing articles are available right now. Visit the blog for more guides.</p>
      : <div className="lbg-blog-grid">{posts.map((post) => <BlogCard key={post.slug} post={post} />)}</div>}
  </section>;
}

export function LeaderboardGuide({ minAccuracy }: { minAccuracy?: number }) {
  const threshold = minAccuracy === undefined ? 'the required accuracy threshold' : `${minAccuracy}% accuracy`;
  const faqs = [
    ['Who can appear on the leaderboard?', `Signed-in users with a completed test or game meeting ${threshold} can be ranked.`],
    ['When does my score update?', 'After a qualifying result is saved, refresh the board or switch periods to see your best result for that period.'],
    ['How are ties handled?', 'Higher WPM ranks first. Equal speeds are ordered by the earlier result, then by user ID if needed.'],
    ['When do the time periods reset?', 'Today resets at midnight UTC, the week starts Monday at midnight UTC, and the month starts on its first day. All Time does not reset.'],
    ['Can practice improve my rank?', 'Practice can help you build accuracy and speed. Practice sessions do not count directly toward this leaderboard.'],
  ];
  useJsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({
    '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
  })) });
  return <div className="lbg-guide">
    <div className="lbg-editorial"><AboutPanel /><JoinPanel threshold={threshold} /></div>
    <section className="lbg-explore">
      <div className="lbg-heading"><div><span className="lbg-eyebrow"><Keyboard size={15} /> Typing tools</span><h2>Explore Typeoye</h2></div></div>
      <div className="lbg-explore-grid">{EXPLORE.map(([Icon, title, description, path]) => <Link key={path} to={path}>
        <div className="lbg-explore-top"><span><Icon size={23} /></span><ArrowRight size={17} /></div>
        <h3>{title}</h3><p>{description}</p>
      </Link>)}</div>
    </section>
    <LatestBlogs />
    <section className="lbg-faq-section">
      <h2>Frequently Asked Questions</h2>
      <div className="lbg-faq">{faqs.map(([q, a]) => <details key={q}><summary>{q}<ChevronDown size={17} /></summary><p>{a}</p></details>)}</div>
    </section>
  </div>;
}
