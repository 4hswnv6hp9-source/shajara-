import Link from "next/link";
import SearchResults from "../../components/SearchResults";

export default function SearchPage({searchParams}:{searchParams?:{q?:string}}){
 const query=searchParams?.q||"";
 return <main className="searchPage"><header className="listingNav"><Link href="/">← Library</Link><span>Search the collection</span></header><section><p className="eyebrow">Discover</p><h1>Search the library</h1><p className="listingIntro">Want to browse instead? <Link href="/topics"><u>Explore all topics and articles →</u></Link></p><form action="/search"><input name="q" defaultValue={query} placeholder="Search articles, subjects, or keywords" aria-label="Search articles" /><button type="submit">Search</button></form><SearchResults query={query}/><div className="searchSuggestions"><Link href="/search?q=AI">Artificial intelligence</Link><Link href="/search?q=climate">Climate</Link><Link href="/search?q=language">Languages</Link><Link href="/search?q=history">History</Link></div></section></main>
}
