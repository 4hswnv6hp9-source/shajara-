"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Article } from "../lib/articles";

type BookPage = { heading?: string; text?: string; kind: "title" | "chapter" | "references"; chapter?: string };

function splitText(text: string, limit = 620): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const part = sentence.trim();
    if (current && `${current} ${part}`.length > limit) {
      chunks.push(current);
      current = part;
    } else current = current ? `${current} ${part}` : part;
  }
  if (current) chunks.push(current);
  return chunks;
}

function makePages(article: Article): BookPage[] {
  const pages: BookPage[] = [{ kind: "title", heading: article.title, text: article.introduction }];
  for (const section of article.sections) {
    const paragraphs = splitText(section.text);
    paragraphs.forEach((text, index) => pages.push({
      kind: "chapter",
      chapter: section.heading,
      heading: index === 0 ? section.heading : undefined,
      text,
    }));
  }
  pages.push({ kind: "references", heading: "Further reading", text: article.references.join("\n\n") });
  return pages;
}

export default function BookExperience({ article }: { article: Article }) {
  const pages = useMemo(() => makePages(article), [article]);
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(0);
  const [fontSize, setFontSize] = useState(19);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [bookmark, setBookmark] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [turning, setTurning] = useState(false);
  const bookRef = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);
  const pageStep = isMobile ? 1 : 2;
  const visiblePages = isMobile ? [pages[page]].filter(Boolean) : pages.slice(page, page + 2);
  const progress = Math.round(((page + 1) / pages.length) * 100);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    const saved = Number(localStorage.getItem(`book-page:${article.id}`) || 0);
    if (Number.isFinite(saved) && saved > 0) setPage(Math.min(saved, pages.length - 1));
    const savedBookmark = Number(localStorage.getItem(`book-bookmark:${article.id}`));
    if (Number.isFinite(savedBookmark) && savedBookmark > 0) setBookmark(Math.min(savedBookmark, pages.length - 1));
    return () => media.removeEventListener("change", update);
  }, [article.id, pages.length]);

  const turn = useCallback((direction: -1 | 1) => {
    setPage(current => {
      const next = Math.max(0, Math.min(pages.length - 1, current + direction * pageStep));
      if (next !== current) {
        setTurning(true);
        localStorage.setItem(`book-page:${article.id}`, String(next));
        window.setTimeout(() => setTurning(false), 450);
      }
      return next;
    });
  }, [article.id, pageStep, pages.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!opened) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); turn(1); }
      if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); turn(-1); }
      if (event.key === "Escape") setOpened(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, turn]);

  const openBook = () => {
    setOpened(true);
    bookRef.current?.focus();
  };

  const toggleBookmark = () => {
    if (bookmark === page) {
      localStorage.removeItem(`book-bookmark:${article.id}`);
      setBookmark(null);
    } else {
      localStorage.setItem(`book-bookmark:${article.id}`, String(page));
      setBookmark(page);
    }
  };

  const goToChapter = (target: string) => {
    const chapterPage = pages.findIndex(item => item.chapter === target);
    if (chapterPage >= 0) {
      setPage(chapterPage);
      localStorage.setItem(`book-page:${article.id}`, String(chapterPage));
    }
  };

  const fullscreen = () => {
    if (!document.fullscreenElement) void bookRef.current?.requestFullscreen?.();
    else void document.exitFullscreen?.();
  };

  return <section className={`bookExperience ${theme === "dark" ? "bookDark" : ""}`} ref={bookRef} tabIndex={-1} aria-label={`Digital book: ${article.title}`}>
    {!opened ? <div className="bookCoverStage">
      <div className="bookCover" style={{ backgroundImage: `linear-gradient(180deg,rgba(13,25,48,.12),rgba(13,25,48,.86)),url("${article.image}")` }}>
        <div className="coverSpine" aria-hidden="true" />
        <div className="coverContent"><span className="coverBrand">THE KNOWLEDGE LIBRARY</span><p>{article.category}</p><h1>{article.title}</h1><h2>{article.subtitle}</h2><div className="coverMeta"><span>By {article.author}</span><span>{article.date}</span><span>{article.readTime} min read</span></div><button className="openBookButton" onClick={openBook}>Open book <span aria-hidden="true">↗</span></button></div>
      </div>
      {page > 0 && <button className="resumeBook" onClick={openBook}>Continue reading · page {page + 1}</button>}
      <p className="coverHint">A digital edition from The Knowledge Library</p>
    </div> : <div className="readerExperience">
      <div className="readerToolbar">
        <button onClick={() => setOpened(false)} aria-label="Close reader and return to book cover">← Cover</button>
        <div className="readerToolbarGroup">
          <label className="chapterSelectLabel">Contents <select aria-label="Jump to chapter" value={pages[page]?.chapter || ""} onChange={event => goToChapter(event.target.value)}><option value="">Choose a chapter</option>{article.sections.map(section => <option key={section.heading} value={section.heading}>{section.heading}</option>)}</select></label>
          <button onClick={() => setFontSize(value => Math.max(16, value - 1))} aria-label="Decrease text size">A−</button>
          <button onClick={() => setFontSize(value => Math.min(26, value + 1))} aria-label="Increase text size">A+</button>
          <button onClick={() => setTheme(value => value === "light" ? "dark" : "light")} aria-label="Toggle reading theme">◐</button>
          <button onClick={toggleBookmark} aria-label={bookmark === page ? "Remove page bookmark" : "Bookmark this page"}>{bookmark === page ? "◆" : "◇"}</button>
          <button onClick={fullscreen} aria-label="Toggle full screen">⛶</button>
        </div>
      </div>
      <div className="bookProgress" role="progressbar" aria-label="Reading progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>
      <div className="bookStage" onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) turn(delta < 0 ? 1 : -1); touchStart.current = null; }}>
        <button className="pageEdge pageEdgePrev" onClick={() => turn(-1)} disabled={page === 0} aria-label="Previous page">‹</button>
        <div className={`bookSpread ${turning ? "pageTurning" : ""}`} style={{ "--book-font-size": `${fontSize}px` } as React.CSSProperties}>
          {visiblePages.map((item, index) => <article className={`paperPage paperPage-${item.kind}`} key={`${page}-${index}`} onClick={event => { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX > rect.left + rect.width * .72) turn(1); else if (event.clientX < rect.left + rect.width * .28) turn(-1); }}>
            <header><span>{item.chapter || article.title}</span><span>THE KNOWLEDGE LIBRARY</span></header>
            {item.kind === "title" ? <div className="paperTitle"><p>{article.category}</p><h1>{item.heading}</h1><p className="paperSubtitle">{article.subtitle}</p><img src={article.image} alt="" /><p>{item.text}</p></div> : <div className="paperCopy">{item.heading && <h2>{item.heading}</h2>}{item.text?.split("\n\n").map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>}
            <footer><span>{article.author}</span><span>{page + index + 1}</span></footer>
          </article>)}
        </div>
        <button className="pageEdge pageEdgeNext" onClick={() => turn(1)} disabled={page >= pages.length - pageStep} aria-label="Next page">›</button>
      </div>
      <div className="readerBottomBar"><button onClick={() => turn(-1)} disabled={page === 0}>← Previous</button><span>PAGE {page + 1} / {pages.length} <i>·</i> {progress}%</span><button onClick={() => turn(1)} disabled={page >= pages.length - pageStep}>Next →</button></div>
      <p className="readerHelp">Turn pages with the arrows, swipe, or use your keyboard arrow keys.</p>
    </div>}
  </section>;
}
