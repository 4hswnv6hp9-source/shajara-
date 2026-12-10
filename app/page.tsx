import Link from "next/link";
import { articles, categories } from "../lib/articles";

export const metadata = {
  title: "The Knowledge Library",
  description: "Clear, beautifully designed explanations across science, culture, technology, and the human world.",
};

export default function HomePage() {
  const featured = articles.filter(article => article.featured).slice(0, 3);
  const latest = articles.slice(0, 6);
  const popular = articles.filter(article => article.popular).slice(0, 5);

  return <main className="kl-shell">
    <header className="kl-nav">
      <Link className="kl-brand" href="/" aria-label="The Knowledge Library home"><span>K</span><div><strong>The Knowledge</strong><em>Library</em></div></Link>
      <nav aria-label="Primary navigation"><Link href="/#discover">Discover</Link><Link href="/topics">Topics</Link><Link href="/#latest">Latest</Link></nav>
      <Link className="kl-search" href="/search">Search library</Link>
    </header>

    <section className="kl-hero" id="discover">
      <div className="kl-hero-copy">
        <p className="kl-eyebrow">Ideas for curious minds</p>
        <h1>Knowledge,<br /><i>beautifully explored.</i></h1>
        <p className="kl-lede">Clear, carefully written explanations across science, culture, technology, and the human world.</p>
        <div className="kl-actions"><Link className="kl-primary" href={`/article/${articles[0].id}`}>Start reading</Link><Link className="kl-text" href="/topics">Explore subjects <span>→</span></Link></div>
      </div>
      <Link className="kl-feature" href={`/article/${articles[0].id}`}>
        <img src={articles[0].image} alt="" />
        <div className="kl-feature-bar"><span>Editor&apos;s pick</span><b>{articles[0].readTime} min read</b></div>
        <div className="kl-feature-copy"><p>{articles[0].category}</p><h2>{articles[0].title}</h2><span>Read the feature →</span></div>
      </Link>
    </section>

    <section className="kl-ticker" aria-label="Trending topics"><b>Trending</b>{["Generative AI","Climate resilience","Human memory","Quantum computing","The future of cities"].map(topic => <Link href={`/search?q=${encodeURIComponent(topic)}`} key={topic}>{topic}</Link>)}</section>

    <section className="kl-section">
      <div className="kl-heading"><div><p className="kl-eyebrow">Selected reading</p><h2>Featured stories</h2></div><Link href="/topics">View all topics →</Link></div>
      <div className="kl-featured-grid">{featured.map(article => <Link className="kl-card" href={`/article/${article.id}`} key={article.id}><div><img src={article.image} alt="" /></div><p>{article.category}</p><h3>{article.title}</h3><span>{article.subtitle}</span></Link>)}</div>
    </section>

    <section className="kl-section kl-split" id="latest">
      <div>
        <div className="kl-heading"><div><p className="kl-eyebrow">Just published</p><h2>Latest from the library</h2></div></div>
        <div className="kl-list">{latest.map(article => <Link className="kl-row" href={`/article/${article.id}`} key={article.id}><img src={article.image} alt="" /><div><p>{article.category}</p><h3>{article.title}</h3></div><time>{article.date}</time><b>→</b></Link>)}</div>
      </div>
      <aside className="kl-popular"><p className="kl-eyebrow">Most read this week</p><ol>{popular.map((article, index) => <li key={article.id}><Link href={`/article/${article.id}`}><b>{String(index + 1).padStart(2, "0")}</b><span>{article.title}<small>{article.category}</small></span></Link></li>)}</ol></aside>
    </section>

    <section className="kl-section" id="subjects">
      <div className="kl-heading"><div><p className="kl-eyebrow">Browse the collection</p><h2>Explore subjects</h2></div><Link href="/topics">See every topic →</Link></div>
      <div className="kl-subject-grid">{categories.map(([name, slug], index) => <Link href={`/subject/${slug}`} key={slug}><b>{String(index + 1).padStart(2, "0")}</b><span>{name}</span><i>→</i></Link>)}</div>
    </section>

    <section className="kl-daily"><p className="kl-eyebrow">Daily knowledge</p><blockquote>“The richest human understanding begins when we stay curious about what we do not yet know.”</blockquote><Link href={`/article/${articles[(new Date().getDate()) % articles.length].id}`}>Read today&apos;s idea →</Link></section>

    <footer className="kl-footer"><Link className="kl-brand" href="/"><span>K</span><div><strong>The Knowledge</strong><em>Library</em></div></Link><p>Clear thinking for a changing world.</p><small>© 2026 The Knowledge Library</small></footer>
  </main>;
}
