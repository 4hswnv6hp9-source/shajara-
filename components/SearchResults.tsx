import { articles } from "../../lib/articles";

export default function SearchResults({ query }: { query: string }) {
  const normalized = query.trim().toLowerCase();
  const results = normalized
    ? articles.filter(a => [a.title, a.subtitle, a.category, a.author, ...a.sections.map(s => s.text)].join(" ").toLowerCase().includes(normalized))
    : [];

  return (
    <div className="searchResults">
      {query && <p className="searchStatus">{results.length} result{results.length === 1 ? "" : "s"} for “{query}”</p>}
      {results.map(article => (
        <a className="searchResult" href={`/article/${article.id}`} key={article.id}>
          <img src={article.image} alt="" />
          <div><small>{article.category} · {article.readTime} min</small><h2>{article.title}</h2><p>{article.subtitle}</p></div>
          <b>→</b>
        </a>
      ))}
    </div>
  );
}
