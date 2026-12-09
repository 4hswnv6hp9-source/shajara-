"use client";

import { useEffect, useState } from "react";

export default function ReaderControls({ title }: { title: string }) {
  const [fontSize, setFontSize] = useState(19);
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [language, setLanguage] = useState<"uz" | "ru">("uz");
  const [popup, setPopup] = useState<{ x: number; y: number; text: string; translation: string } | null>(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    setBookmarked(localStorage.getItem(`bookmark:${title}`) === "true");
    setLanguage((localStorage.getItem("library-language") as "uz" | "ru") || "uz");

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0);
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener("scroll", updateProgress);
  }, [title]);

  useEffect(() => {
    document.documentElement.style.setProperty("--reader-size", `${fontSize}px`);
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.dataset.readerTheme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    const translateSelection = async () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (!text || text.length > 1200) return;
      const range = selection?.getRangeAt(0);
      if (!range) return;
      const rect = range.getBoundingClientRect();
      setPopup({ x: rect.left + rect.width / 2, y: rect.bottom + window.scrollY, text, translation: "" });
      setTranslating(true);
      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, target: language }),
        });
        const data = await response.json();
        setPopup(current => current ? { ...current, translation: data.translation || data.error || "Translation unavailable." } : null);
      } catch {
        setPopup(current => current ? { ...current, translation: "Unable to reach the translation service." } : null);
      } finally {
        setTranslating(false);
      }
    };

    document.addEventListener("mouseup", translateSelection);
    document.addEventListener("keyup", translateSelection);
    return () => {
      document.removeEventListener("mouseup", translateSelection);
      document.removeEventListener("keyup", translateSelection);
    };
  }, [language]);

  const changeLanguage = (next: "uz" | "ru") => {
    setLanguage(next);
    localStorage.setItem("library-language", next);
  };

  const toggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    localStorage.setItem(`bookmark:${title}`, String(next));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  return (
    <>
      <div className="progressBar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <aside className="readingTools" aria-label="Reading tools">
        <button onClick={() => setFontSize(v => Math.max(15, v - 1))} aria-label="Decrease font size">A−</button>
        <button onClick={() => setFontSize(v => Math.min(26, v + 1))} aria-label="Increase font size">A+</button>
        <button onClick={() => setDark(v => !v)} aria-label="Toggle reading theme">◐</button>
        <button onClick={toggleBookmark} className={bookmarked ? "active" : ""} aria-label="Bookmark article">{bookmarked ? "●" : "○"}</button>
        <button onClick={toggleFullscreen} aria-label="Enter full screen">⛶</button>
        <label>
          <span>Translate</span>
          <select value={language} onChange={e => changeLanguage(e.target.value as "uz" | "ru")} aria-label="Translation language">
            <option value="uz">Oʻzbekcha</option>
            <option value="ru">Русский</option>
          </select>
        </label>
      </aside>
      {popup && (
        <div className="translationPopup" style={{ left: Math.min(window.innerWidth - 180, Math.max(12, popup.x - 140)), top: Math.min(window.innerHeight - 180 + window.scrollY, popup.y + 10) }} role="dialog" aria-label="Selected text translation">
          <button className="popupClose" onClick={() => setPopup(null)} aria-label="Close translation">×</button>
          <small>Selected text</small>
          <strong>{popup.text}</strong>
          <p>{translating ? "Translating…" : popup.translation}</p>
          <button onClick={() => navigator.clipboard?.writeText(popup.translation || popup.text)}>Copy</button>
        </div>
      )}
    </>
  );
}
