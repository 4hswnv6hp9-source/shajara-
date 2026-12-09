import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "../../../lib/articles";
import ReaderControls from "../../../components/ReaderControls";

export function generateStaticParams(){return articles.map(a=>({id:a.id}))}
export function generateMetadata({params}:{params:{id:string}}){const a=articles.find(x=>x.id===params.id);return {title:a?`${a.title} — The Knowledge Library`:"Article — The Knowledge Library",description:a?.subtitle}}

export default function ArticlePage({params}:{params:{id:string}}){
 const a=articles.find(x=>x.id===params.id);if(!a)return notFound();
 const index=articles.findIndex(x=>x.id===a.id);const prev=articles[index-1];const next=articles[index+1];
 return <main className="readerPage">
  <ReaderControls title={a.title} />
  <header className="readerNav"><Link href="/">← Library</Link><span>{a.category}</span><Link href="/search">Search</Link></header>
  <aside className="readerRail"><span>THE KNOWLEDGE LIBRARY</span><span>{a.readTime} MIN READ</span></aside>
  <article className="readerArticle">
   <header><p className="readerCategory">{a.category}</p><h1>{a.title}</h1><p className="readerSubtitle">{a.subtitle}</p><div className="byline"><span>BY {a.author}</span><time>{a.date}</time></div></header>
   <img className="readerImage" src={a.image} alt="" />
   <div className="articleLead"><p>{a.introduction}</p></div>
   <div className="articleBody">
    {a.sections.map((section,i)=><section key={section.heading} id={`section-${i}`}><h2>{section.heading}</h2><p>{section.text}</p></section>)}
    <section className="references"><h2>Further reading</h2>{a.references.map(r=><p key={r}>{r}</p>)}</section>
   </div>
  </article>
  <nav className="articleNav">{prev?<Link href={`/article/${prev.id}`}><small>Previous</small>{prev.title}</Link>:<span />}<Link href="/">Back to library</Link>{next?<Link href={`/article/${next.id}`}><small>Next</small>{next.title}</Link>:<span />}</nav>
 </main>
}
