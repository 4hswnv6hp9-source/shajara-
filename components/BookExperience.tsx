"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Article } from "../lib/articles";

type BookPage = { heading?: string; text?: string; kind: "title" | "chapter" | "references"; chapter?: string };
type SelectionPopup = { x: number; y: number; text: string; translation: string; source: string; target: "uz" | "ru"; loading: boolean };

function splitText(text: string, limit = 620): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const part = sentence.trim();
    if (current && `${current} ${part}`.length > limit) { chunks.push(current); current = part; }
    else current = current ? `${current} ${part}` : part;
  }
  if (current) chunks.push(current);
  return chunks;
}

function makePages(article: Article): BookPage[] {
  const pages: BookPage[] = [{ kind: "title", heading: article.title, text: article.introduction }];
  for (const section of article.sections) {
    const paragraphs = splitText(section.text);
    paragraphs.forEach((text, index) => pages.push({ kind: "chapter", chapter: section.heading, heading: index === 0 ? section.heading : undefined, text }));
  }
  pages.push({ kind: "references", heading: "Further reading", text: article.references.join("\n\n") });
  return pages;
}

export default function BookExperience({ article, previous, next }: { article: Article; previous?: Article; next?: Article }) {
  const pages = useMemo(() => makePages(article), [article]);
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(0);
  const [fontSize, setFontSize] = useState(19);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [bookmark, setBookmark] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [turning, setTurning] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<"uz" | "ru">("uz");
  const [selection, setSelection] = useState<SelectionPopup | null>(null);
  const [toolbar, setToolbar] = useState<{ x: number; y: number; text: string } | null>(null);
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
    const savedFont = Number(localStorage.getItem("library-font-size") || 19);
    const savedLanguage = localStorage.getItem("library-language");
    if (Number.isFinite(saved) && saved > 0) setPage(Math.min(saved, pages.length - 1));
    if (savedFont >= 16 && savedFont <= 26) setFontSize(savedFont);
    if (savedLanguage === "uz" || savedLanguage === "ru") setTargetLanguage(savedLanguage);
    const savedBookmark = Number(localStorage.getItem(`book-bookmark:${article.id}`));
    if (Number.isFinite(savedBookmark) && savedBookmark > 0) setBookmark(Math.min(savedBookmark, pages.length - 1));
    return () => media.removeEventListener("change", update);
  }, [article.id, pages.length]);

  const turn = useCallback((direction: -1 | 1) => {
    setPage(current => {
      const nextPage = Math.max(0, Math.min(pages.length - 1, current + direction * pageStep));
      if (nextPage !== current) {
        setTurning(true);
        localStorage.setItem(`book-page:${article.id}`, String(nextPage));
        window.setTimeout(() => setTurning(false), 450);
      }
      return nextPage;
    });
  }, [article.id, pageStep, pages.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!opened) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); turn(1); }
      if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); turn(-1); }
      if (event.key === "Escape") { setSelection(null); setToolbar(null); setOpened(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, turn]);

  useEffect(() => {
    const handleSelection = () => {
      if (!opened) return;
      const browserSelection = window.getSelection();
      const text = browserSelection?.toString().trim();
      if (!text || text.length > 5000 || !browserSelection?.rangeCount) { setToolbar(null); return; }
      const range = browserSelection.getRangeAt(0);
      const reader = document.querySelector(".bookExperience");
      if (!reader?.contains(range.commonAncestorContainer)) return;
      const rect = range.getBoundingClientRect();
      setSelection(null);
      setToolbar({ x: rect.left + rect.width / 2, y: rect.top + window.scrollY - 48, text });
    };
    document.addEventListener("mouseup", handleSelection);
    document.addEventListener("touchend", handleSelection);
    document.addEventListener("keyup", handleSelection);
    return () => { document.removeEventListener("mouseup", handleSelection); document.removeEventListener("touchend", handleSelection); document.removeEventListener("keyup", handleSelection); };
  }, [opened]);

  const changeFont = (value: number) => {
    const next = Math.max(16, Math.min(26, value));
    setFontSize(next);
    localStorage.setItem("library-font-size", String(next));
  };

  const translateSelection = async (text: string, target: "uz" | "ru", rect?: DOMRect) => {
    setTargetLanguage(target);
    localStorage.setItem("library-language", target);
    setToolbar(null);
    const left = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const top = rect ? rect.bottom + window.scrollY + 10 : window.scrollY + window.innerHeight / 2;
    setSelection({ x: left, y: top, text, translation: "", source: "Detecting…", target, loading: true });
    try {
      const response = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, target }) });
      const data = await response.json();
      setSelection(current => current?.text === text ? { ...current, translation: response.ok ? data.translation : data.error || "Translation unavailable.", source: data.source ? (data.source === "uz" ? "Uzbek" : data.source === "ru" ? "Russian" : "English") : "Original", loading: false } : current);
    } catch {
      setSelection(current => current?.text === text ? { ...current, translation: "Unable to reach the translation service.", loading: false } : current);
    }
  };

  const openSelectionTranslation = () => {
    if (!toolbar) return;
    const browserSelection = window.getSelection();
    const range = browserSelection?.rangeCount ? browserSelection.getRangeAt(0) : null;
    void translateSelection(toolbar.text, targetLanguage, range?.getBoundingClientRect());
  };

  const openBook = () => { setOpened(true); bookRef.current?.focus(); };

  const toggleBookmark = () => {
    if (bookmark === page) { localStorage.removeItem(`book-bookmark:${article.id}`); setBookmark(null); }
    else { localStorage.setItem(`book-bookmark:${article.id}`, String(page)); setBookmark(page); }
  };

  const toggleFullscreen = () => { if (!document.fullscreenElement) void bookRef.current?.requestFullscreen?.(); else void document.exitFullscreen?.(); };
  const share = async () => { const data = { title: article.title, text: article.subtitle, url: window.location.href }; if (navigator.share) await navigator.share(data).catch(() => undefined); else await navigator.clipboard?.writeText(window.location.href); };
  const copySelected = async () => { const text = window.getSelection()?.toString().trim(); if (text) await navigator.clipboard?.writeText(text); };
  const goToChapter = (target: string) => { const chapterPage = pages.findIndex(item => item.chapter === target); if (chapterPage >= 0) { setPage(chapterPage); localStorage.setItem(`book-page:${article.id}`, String(chapterPage)); } };

  return <section className={`bookExperience ${theme === "dark" ? "bookDark" : ""} ${readingMode ? "smartReadingMode" : ""}`} ref={bookRef} tabIndex={-1} aria-label={`Digital book: ${article.title}`}>
    {!opened ? <div className="bookCoverStage">
      <div className="bookCover" style={{ backgroundImage: `linear-gradient(180deg,rgba(13,25,48,.12),rgba(13,25,48,.86)),url("${article.image}")` }}>
        <div className="coverSpine" aria-hidden="true" /><div className="coverContent"><span className="coverBrand">THE KNOWLEDGE LIBRARY</span><p>{article.category}</p><h1>{article.title}</h1><h2>{article.subtitle}</h2><div className="coverMeta"><span>By {article.author}</span><span>{article.date}</span><span>{article.readTime} min read</span></div><button className="openBookButton" onClick={openBook}>Open book <span aria-hidden="true">↗</span></button></div>
      </div>
      {page > 0 && <button className="resumeBook" onClick={openBook}>Continue reading · page {page + 1}</button>}<p className="coverHint">A digital edition from The Knowledge Library</p>
    </div> : <div className="readerExperience">
      <div className="readerToolbar">
        <button onClick={() => setOpened(false)} aria-label="Close reader and return to book cover">← Cover</button>
        <div className="smartReaderControls">
          <button onClick={() => window.history.back()} title="Back to Library" aria-label="Back to Library">← Library</button>
          <button onClick={toggleBookmark} className={bookmark === page ? "activeBookmark" : ""} title="Bookmark page" aria-label={bookmark === page ? "Remove bookmark" : "Bookmark page"}>{bookmark === page ? "◆" : "◇"}</button>
          <button onClick={share} title="Share article" aria-label="Share article">↗ Share</button>
          <button onClick={copySelected} title="Copy selected text" aria-label="Copy selected text">Copy</button>
          <button onClick={() => setSettingsOpen(value => !value)} title="Reading settings" aria-expanded={settingsOpen} aria-label="Reading settings">Aa</button>
          <button onClick={() => setReadingMode(value => !value)} title="Reading mode" aria-pressed={readingMode} aria-label="Toggle reading mode">Focus</button>
          <button onClick={toggleFullscreen} title="Fullscreen" aria-label="Toggle fullscreen">⛶</button>
        </div>
      </div>
      {settingsOpen && <aside className="smartReaderSettings" aria-label="Reading settings"><h3>Reading settings</h3><div className="smartSettingsRow"><span>Font size</span><button onClick={() => changeFont(fontSize - 1)} aria-label="Decrease font size">A−</button><button onClick={() => changeFont(19)} aria-label="Reset font size">Reset</button><button onClick={() => changeFont(fontSize + 1)} aria-label="Increase font size">A+</button></div><div className="smartSettingsRow"><span>Theme</span><button onClick={() => setTheme("light")} aria-label="Light theme">Light</button><button onClick={() => setTheme("dark")} aria-label="Dark theme">Dark</button></div></aside>}
      <div className="bookProgress" role="progressbar" aria-label="Reading progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>
      <div className="readerToolbar"><label className="chapterSelectLabel">Contents <select aria-label="Jump to chapter" value={pages[page]?.chapter || ""} onChange={event => goToChapter(event.target.value)}><option value="">Choose a chapter</option>{article.sections.map(section => <option key={section.heading} value={section.heading}>{section.heading}</option>)}</select></label></div>
      <div className="bookStage" onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { if (touchStart.current === null) return; const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) turn(delta < 0 ? 1 : -1); touchStart.current = null; }}>
        <button className="pageEdge pageEdgePrev" onClick={() => turn(-1)} disabled={page === 0} aria-label="Previous page">‹</button>
        <div className={`bookSpread ${turning ? "pageTurning" : ""}`} style={{ "--book-font-size": `${fontSize}px` } as React.CSSProperties}>{visiblePages.map((item, index) => <article className={`paperPage paperPage-${item.kind}`} key={`${page}-${index}`} onClick={event => { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX > rect.left + rect.width * .72) turn(1); else if (event.clientX < rect.left + rect.width * .28) turn(-1); }}><header><span>{item.chapter || article.title}</span><span>THE KNOWLEDGE LIBRARY</span></header>{item.kind === "title" ? <div className="paperTitle"><p>{article.category}</p><h1>{item.heading}</h1><p className="paperSubtitle">{article.subtitle}</p><img src={article.image} alt="" /><p>{item.text}</p></div> : <div className="paperCopy">{item.heading && <h2>{item.heading}</h2>}{item.text?.split("\n\n").map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>}<footer><span>{article.author}</span><span>{page + index + 1}</span></footer></article>)}</div>
        <button className="pageEdge pageEdgeNext" onClick={() => turn(1)} disabled={page >= pages.length - pageStep} aria-label="Next page">›</button>
      </div>
      <div className="readerBottomBar"><button onClick={() => turn(-1)} disabled={page === 0}>← Previous</button><span>PAGE {page + 1} / {pages.length} <i>·</i> {progress}%</span><div className="smartArticleNav">{previous && <a href={`/article/${previous.id}`}>← Previous article</a>}{next && <a href={`/article/${next.id}`}>Next article →</a>}</div><button onClick={() => turn(1)} disabled={page >= pages.length - pageStep}>Next →</button></div>
      <p className="readerHelp">Turn pages with the arrows, swipe, or use your keyboard arrow keys.</p>
    </div>}

    {toolbar && <div className="smartSelectionToolbar" style={{ left: Math.min(window.innerWidth - 150, Math.max(12, toolbar.x - 70)), top: Math.max(8, toolbar.y) }}><select value={targetLanguage} onChange={event => setTargetLanguage(event.target.value as "uz" | "ru")} aria-label="Translation language"><option value="uz">Uzbek</option><option value="ru">Russian</option></select><button onMouseDown={event => event.preventDefault()} onClick={openSelectionTranslation}>Translate</button></div>}
    {selection && <aside className="smartTranslationSheet" style={{ left: Math.min(window.innerWidth - 432, Math.max(12, selection.x - 210)), top: Math.min(window.innerHeight - 420, Math.max(12, selection.y)) }} role="dialog" aria-label="Text translation"><div className="sheetHead"><h3>Translate selected text</h3><button className="sheetClose" onClick={() => setSelection(null)} aria-label="Close translation">×</button></div><label>Original · {selection.source}</label><div className="selectedOriginal">{selection.text}</div><label>Translate to</label><select value={selection.target} onChange={event => void translateSelection(selection.text, event.target.value as "uz" | "ru")}>{/* target selector */}<option value="uz">Oʻzbekcha</option><option value="ru">Русский</option></select><label>Translation</label><div className="translatedText">{selection.loading ? "Translating…" : selection.translation}</div><div className="sheetActions"><button onClick={() => navigator.clipboard?.writeText(selection.translation)} disabled={!selection.translation || selection.loading}>Copy translation</button></div></aside>}
  </section>;
}
