import Link from "next/link";

export default function SearchPage({searchParams}:{searchParams?:{q?:string}}){
 const query=(searchParams?.q||"").toLowerCase();
 return <main className="searchPage"><header className="listingNav"><Link href="/">← Library</Link><span>Search the collection</span></header><section><p className="eyebrow">Discover</p><h1>Search the library</h1><form action="/search"><input name="q" defaultValue={searchParams?.q||""} placeholder="Search articles, subjects, or keywords" aria-label="Search articles" /><button type="submit">Search</button></form>{query&&<p className="searchStatus">Showing results for “{searchParams?.q}”</p>}<div className="searchSuggestions"><Link href="/search?q=AI">Artificial intelligence</Link><Link href="/search?q=climate">Climate</Link><Link href="/search?q=language">Languages</Link><Link href="/search?q=history">History</Link></div></section></main>
}
