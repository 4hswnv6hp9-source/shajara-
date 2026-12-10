import Link from "next/link";
import { articles, categories } from "../../lib/articles";

export const metadata = { title: "All topics — The Knowledge Library", description: "Browse every subject and article in the Knowledge Library." };

export default function TopicsPage() {
  return (
    <main className="listingPage">
      <header className="listingNav"><Link href="/">← Library</Link><Link href="/search">Search</Link></header>
      <section>
        <p className="eyebrow">Explore the collection</p>
        <h1>All topics</h1>
        <p className="listingIntro">Browse every subject and discover articles across the library. New topics can be added to the collection as it grows.</p>
        <div className="subjectGrid">
          {categories.map(([name, slug], index) => {
            const count = articles.filter(article => article.categorySlug === slug).length;
            return <Link href={`/subject/${slug}`} key={slug}><b>{String(index + 1).padStart(2, "0")}</b><span>{name}<small className="topicCount">{count} {count === 1 ? "article" : "articles"}</small></span><i>→</i></Link>;
          })}
        </div>
        <h2 className="topicArticlesHeading">Every article</h2>
        <div className="listingGrid">
          {articles.map(article => <Link className="listingCard" href={`/article/${article.id}`} key={article.id}>
            <img src={article.image} alt="" />
            <p>{article.category} · {article.readTime} min read</p>
            <h2>{article.title}</h2>
            <span>{article.subtitle}</span>
          </Link>)}
        </div>
      </section>
    </main>
  );
}
