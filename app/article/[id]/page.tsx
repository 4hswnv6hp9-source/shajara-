import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "../../../lib/articles";
import BookExperience from "../../../components/BookExperience";

export function generateStaticParams() { return articles.map(article => ({ id: article.id })); }

export function generateMetadata({ params }: { params: { id: string } }) {
  const article = articles.find(item => item.id === params.id);
  if (!article) return { title: "Article — The Knowledge Library" };
  return { title: `${article.title} — The Knowledge Library`, description: article.subtitle, openGraph: { title: article.title, description: article.subtitle, images: [article.image], type: "article" } };
}

export default function ArticlePage({ params }: { params: { id: string } }) {
  const article = articles.find(item => item.id === params.id);
  if (!article) notFound();
  const index = articles.findIndex(item => item.id === article.id);
  const previous = articles[index - 1];
  const next = articles[index + 1];

  return <main className="bookRoute">
    <header className="bookRouteNav"><Link href="/">← The Knowledge Library</Link><Link href="/search">Search</Link></header>
    <BookExperience article={article} previous={previous} next={next} />
    <nav className="bookRelated" aria-label="Related articles">
      {previous && <Link href={`/article/${previous.id}`}><small>Previous book</small>{previous.title}</Link>}
      <Link href="/topics">Browse all topics →</Link>
      {next && <Link href={`/article/${next.id}`}><small>Next book</small>{next.title}</Link>}
    </nav>
    <details className="bookAccessibleText"><summary>Read the accessible text version</summary>
      <article><h1>{article.title}</h1><p>{article.subtitle}</p><p>{article.introduction}</p>
        {article.sections.map(section => <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}
        <h2>Further reading</h2>{article.references.map(reference => <p key={reference}>{reference}</p>)}
      </article>
    </details>
  </main>;
}
