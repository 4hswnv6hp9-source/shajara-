'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type DrawerArticle = {
  id: string; title: string; subtitle: string; category: string; author: string; date: string;
  readTime: number; image: string; introduction: string; sections: { heading: string; text: string }[];
  references: string[];
};

type SelectionPopup = { x: number; y: number; text: string; translation: string };

export default function ArticleDrawer({ articles }: { articles: DrawerArticle[] }) {
  const [article, setArticle] = useState<DrawerArticle | null>(null);
  const [fontSize, setFontSize] = useState(19);
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useState(0);
  const [language, setLanguage] = useState<'uz' | 'ru'>('uz');
  const [popup, setPopup] = useState<SelectionPopup | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('library-language');
    if (savedLanguage === 'uz' || savedLanguage === 'ru') setLanguage(savedLanguage);

    const openFromPath = () => {
      const match = window.location.pathname.match(/^\/article\/([^/]+)\/?$/);
      setArticle(match ? articles.find(item => item.id === decodeURIComponent(match[1])) || null : null);
      setPopup(null);
    };
    openFromPath();
    window.addEventListener('popstate', openFromPath);

    const intercept = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href^="/article/"]') as HTMLAnchorElement | null;
      if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target === '_blank') return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const id = url.pathname.split('/').filter(Boolean).pop();
      const found = articles.find(item => item.id === id);
      if (!found) return;
      event.preventDefault();
      window.history.pushState({ articleDrawer: true }, '', url.pathname);
      setArticle(found);
      setProgress(0);
      setPopup(null);
    };
    document.addEventListener('click', intercept);
    return () => {
      window.removeEventListener('popstate', openFromPath);
      document.removeEventListener('click', intercept);
    };
  }, [articles]);

  useEffect(() => {
    if (!article) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const history = JSON.parse(localStorage.getItem('library-history') || '[]') as string[];
    localStorage.setItem('library-history', JSON.stringify([article.id, ...history.filter(id => id !== article.id)].slice(0, 20)));
    const storedBookmarks = JSON.parse(localStorage.getItem('library-bookmarks') || '[]') as string[];
    setBookmarked(storedBookmarks.includes(article.id));
    return () => { document.body.style.overflow = oldOverflow; };
  }, [article]);

  useEffect(() => {
    const element = document.querySelector<HTMLElement>('.drawerScroll');
    if (!article || !element) return;
    const update = () => {
      const total = element.scrollHeight - element.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, element.scrollTop / total * 100)) : 0);
    };
    element.addEventListener('scroll', update, { passive: true });
    update();
    return () => element.removeEventListener('scroll', update);
  }, [article, fontSize]);

  useEffect(() => {
    if (!article) return;
    const handleSelection = async () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (!text || text.length > 1200 || !selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      const drawer = document.querySelector('.articleDrawer');
      if (!drawer?.contains(range.commonAncestorContainer)) return;
      const rect = range.getBoundingClientRect();
      setPopup({ x: rect.left + rect.width / 2, y: rect.bottom, text, translation: 'Translating…' });
      try {
        const response = await fetch('/api/translate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, target: language }),
        });
        const data = await response.json();
        setPopup(current => current?.text === text ? { ...current, translation: response.ok ? data.translation : data.error || 'Translation unavailable.' } : current);
      } catch {
        setPopup(current => current?.text === text ? { ...current, translation: 'Unable to reach the translation service.' } : current);
      }
    };
    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);
    document.addEventListener('keyup', handleSelection);
    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
      document.removeEventListener('keyup', handleSelection);
    };
  }, [article, language]);

  useEffect(() => {
    if (!article) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [article]);

  const close = () => {
    setPopup(null);
    if (window.history.state?.articleDrawer) window.history.back();
    else {
      window.history.pushState({}, '', '/');
      setArticle(null);
    }
  };

  const changeLanguage = (next: 'uz' | 'ru') => {
    setLanguage(next);
    localStorage.setItem('library-language', next);
  };

  const toggleBookmark = () => {
    if (!article) return;
    const stored = JSON.parse(localStorage.getItem('library-bookmarks') || '[]') as string[];
    const next = stored.includes(article.id) ? stored.filter(id => id !== article.id) : [...stored, article.id];
    localStorage.setItem('library-bookmarks', JSON.stringify(next));
    setBookmarked(next.includes(article.id));
  };

  const share = async () => {
    if (!article) return;
    const data = { title: article.title, text: article.subtitle, url: window.location.href };
    if (navigator.share) await navigator.share(data).catch(() => undefined);
    else await navigator.clipboard?.writeText(window.location.href);
  };

  const fullscreen = () => {
    const drawer = document.querySelector('.articleDrawer');
    if (!document.fullscreenElement) void drawer?.requestFullscreen?.();
    else void document.exitFullscreen?.();
  };

  return <AnimatePresence>
    {article && <motion.div className="articleDrawerShell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="drawerBackdrop" onClick={close} aria-hidden="true" />
      <motion.article className={`articleDrawer ${dark ? 'drawerDark' : ''}`} role="dialog" aria-modal="true" aria-label={article.title} initial={{ x: '100%', rotateY: -4 }} animate={{ x: 0, rotateY: 0 }} exit={{ x: '100%', rotateY: -4 }} transition={{ type: 'spring', damping: 32, stiffness: 260 }}>
        <div className="drawerProgress"><span style={{ width: `${progress}%` }} /></div>
        <header className="drawerTopbar">
          <button onClick={close} aria-label="Close article">← Library</button>
          <span>{article.category}</span>
          <div>
            <button onClick={() => setFontSize(v => Math.max(15, v - 1))} aria-label="Decrease font size">A−</button>
            <button onClick={() => setFontSize(v => Math.min(26, v + 1))} aria-label="Increase font size">A+</button>
            <button onClick={() => setDark(v => !v)} aria-label="Toggle dark reading mode">◐</button>
            <button onClick={toggleBookmark} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}>{bookmarked ? '◆' : '◇'}</button>
            <button onClick={share} aria-label="Share article">↗</button>
            <button onClick={fullscreen} aria-label="Toggle full screen">⛶</button>
          </div>
        </header>
        <div className="drawerLanguage"><label>Translate <select value={language} onChange={event => changeLanguage(event.target.value as 'uz' | 'ru')}><option value="uz">Oʻzbekcha</option><option value="ru">Русский</option></select></label></div>
        <div className="drawerScroll" style={{ '--drawer-size': `${fontSize}px` } as React.CSSProperties}>
          <header className="drawerHeading"><p>{article.category}</p><h1>{article.title}</h1><h2>{article.subtitle}</h2><div><span>By {article.author}</span><span>{article.date}</span><span>{article.readTime} min read</span></div></header>
          <img className="drawerImage" src={article.image} alt="" />
          <div className="drawerLead"><p>{article.introduction}</p></div>
          <div className="drawerBody">{article.sections.map(section => <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}</div>
          <aside className="drawerReferences"><h2>References</h2>{article.references.map(reference => <p key={reference}>{reference}</p>)}</aside>
        </div>
      </motion.article>
      {popup && <div className="drawerTranslation" style={{ left: Math.min(window.innerWidth - 300, Math.max(12, popup.x - 140)), top: Math.min(window.innerHeight - 170, Math.max(12, popup.y + 10)) }} role="status"><button className="translationClose" onClick={() => setPopup(null)} aria-label="Close translation">×</button><small>Selected text</small><strong>{popup.text}</strong><p>{popup.translation}</p><button onClick={() => navigator.clipboard?.writeText(popup.translation)}>Copy translation</button></div>}
    </motion.div>}
  </AnimatePresence>;
}
