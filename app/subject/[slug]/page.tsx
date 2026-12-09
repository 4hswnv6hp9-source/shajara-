import Link from "next/link";
import { categories, articles } from "../../../lib/articles";

export function generateStaticParams(){return categories.map(([,slug])=>({slug}))}
export default function SubjectPage({params}:{params:{slug:string}}){
 const found=categories.find(([,slug])=>slug===params.slug);const name=found?.[0]||"Subject";
 const items=articles.filter(a=>a.categorySlug===params.slug);
 return <main className="listingPage"><header className="listingNav"><Link href="/">← Library</Link><Link href="/search">Search</Link></header><section><p className="eyebrow">Subject collection</p><h1>{name}</h1><p className="listingIntro">Explore selected essays, explanations, and ideas from across the library.</p><div className="listingGrid">{items.length?items.map(a=><Link className="listingCard" href={`/article/${a.id}`} key={a.id}><img src={a.image} alt="" /><p>{a.category}</p><h2>{a.title}</h2><span>{a.subtitle}</span></Link>):<p>No articles in this collection yet.</p>}</div></section></main>
}
