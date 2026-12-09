import Link from "next/link";

export default function HomePage() {
  return (
    <main className="shell">
      <header className="nav">
        <Link className="brand" href="/" aria-label="The Knowledge Library home">
          <span className="brandMark">K</span>
          <span><strong>The Knowledge</strong><em>Library</em></span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/#discover">Discover</Link>
          <Link href="/#subjects">Subjects</Link>
          <Link href="/#latest">Latest</Link>
        </nav>
        <Link className="navButton" href="/search">Search library</Link>
      </header>

      <section className="hero">
        <div className="heroCopy">
          <p className="eyebrow">Ideas for curious minds</p>
          <h1>Knowledge,<br /><i>beautifully explored.</i></h1>
          <p className="lede">Clear, carefully written explanations across science, culture, technology, and the human world.</p>
          <div className="heroActions">
            <Link className="primary" href="/article/ai-creative-partner">Start reading</Link>
            <Link className="textLink" href="#subjects">Explore subjects <span>→</span></Link>
          </div>
        </div>
        <Link className="heroFeature" href="/article/ai-creative-partner">
          <img src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=82" alt="Artificial intelligence concept" />
          <div className="featureLabel"><span>Editor&apos;s pick</span><b>06 min read</b></div>
          <div className="featureText">
            <p>Artificial Intelligence</p>
            <h2>When AI becomes a creative partner</h2>
            <span>Read the feature →</span>
          </div>
        </Link>
      </section>

      <section className="ticker" aria-label="Trending topics">
        <span>Trending</span>
        <Link href="/search?q=AI">Generative AI</Link>
        <Link href="/search?q=climate">Climate resilience</Link>
        <Link href="/search?q=memory">Human memory</Link>
        <Link href="/search?q=quantum">Quantum computing</Link>
      </section>

      <section className="section" id="discover">
        <div className="sectionHeading"><div><p className="eyebrow">Selected reading</p><h2>Featured stories</h2></div><Link href="/search">View all →</Link></div>
        <div className="featuredGrid">
          <Card id="living-planet" image="photo-1470770841072-f978cf4d019e" category="Environment" title="The Living Planet in a Changing Climate" subtitle="What resilient ecosystems can teach us about adaptation." />
          <Card id="knowledge-trust" image="photo-1451187580459-43490279c0fa" category="Digital Society" title="The Architecture of Trust in the Age of Algorithms" subtitle="How societies decide what evidence deserves belief." />
          <Card id="learning-science" image="photo-1523580846011-d3a5bc25702b" category="Education" title="Learning Is a Design Problem" subtitle="How retrieval, feedback, and practice improve durable knowledge." />
        </div>
      </section>

      <section className="section splitSection" id="latest">
        <div>
          <div className="sectionHeading"><div><p className="eyebrow">Just published</p><h2>Latest from the library</h2></div></div>
          <div className="articleList">
            <Row id="human-memory" image="photo-1500530855697-b586d89ba3ee" category="Psychology" title="How the Mind Stores a Life" date="Dec 5" />
            <Row id="quantum-computing" image="photo-1635070041078-e363dbe005cb" category="Technology" title="Quantum Computing Beyond the Hype" date="Dec 2" />
            <Row id="ancient-cities" image="photo-1539650116574-75c0c6d73f6e" category="History" title="The Civilizations Built on Shared Knowledge" date="Nov 28" />
            <Row id="economic-resilience" image="photo-1526304640581-d334cdbbf45e" category="Economics" title="Economies Built for Resilience" date="Nov 24" />
          </div>
        </div>
        <aside className="popular">
          <p class="eyebrow">Most read this week</p>
          <ol>
            <li><Link href="/article/exoplanets"><b>01</b><span>Reading the Atmospheres of Other Worlds<small>Space &amp; Astronomy</small></span></Link></li>
            <li><Link href="/article/human-microbiome"><b>02</b><span>The Human Microbiome<small>Medicine</small></span></Link></li>
            <li><Link href="/article/media-literacy"><b>03</b><span>The Media Literacy Challenge<small>Communication</small></span></Link></li>
            <li><Link href="/article/beautiful-proof"><b>04</b><span>The Beautiful Logic of Proof<small>Mathematics</small></span></Link></li>
          </ol>
        </aside>
      </section>

      <section className="section" id="subjects">
        <div className="sectionHeading"><div><p className="eyebrow">Browse the collection</p><h2>Explore subjects</h2></div></div>
        <div className="subjectGrid">
          {[["Science & Technology","science-technology","01"],["Artificial Intelligence","artificial-intelligence","02"],["Environment & Climate","environment-climate","03"],["Psychology","psychology","04"],["Philosophy","philosophy","05"],["History & Civilization","history-civilization","06"],["Economics & Finance","economics-finance","07"],["Medicine & Biology","medicine-human-biology","08"],["Space & Astronomy","space-astronomy","09"],["Mathematics","mathematics","10"],["Literature & Culture","literature-culture","11"],["Modern World Issues","modern-world-issues","12"]].map(s => <Link className="subject" href={`/subject/${s[1]}`} key={s[1]}><b>{s[2]}</b><span>{s[0]}</span><i>→</i></Link>)}
        </div>
      </section>

      <footer><Link className="brand" href="/"><span className="brandMark">K</span><span><strong>The Knowledge</strong><em>Library</em></span></Link><p>Clear thinking for a changing world.</p><span>© 2026 The Knowledge Library</span></footer>
    </main>
  );
}

function Card({id,image,category,title,subtitle}:{id:string,image:string,category:string,title:string,subtitle:string}){return <Link className="featureCard" href={`/article/${id}`}><div className="cardImage"><img src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=82`} alt="" /><span>7 min</span></div><p>{category}</p><h3>{title}</h3><div>{subtitle}<b>→</b></div></Link>}
function Row({id,image,category,title,date}:{id:string,image:string,category:string,title:string,date:string}){return <Link className="row" href={`/article/${id}`}><img src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=300&q=82`} alt="" /><div><p>{category}</p><h3>{title}</h3></div><time>{date}</time><b>→</b></Link>}
