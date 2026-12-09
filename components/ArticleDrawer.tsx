'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type DrawerArticle = {
  id: string; title: string; subtitle: string; category: string; author: string; date: string;
  readTime: number; image: string; introduction: string; sections: { heading: string; text: string }[];
  references: string[];
};

export default function ArticleDrawer({ articles }: { articles: DrawerArticle[] }) {
  const [article, setArticle] = useState<DrawerArticle | null>(null);
  const [fontSize, setFontSize] = useState(19);
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useState(0);
  const [language, setLanguage] = useState<'uz' | 'ru'>('uz');
  const [popup, setPopup] = useState<{ x: number; y: number; text: string; translation: string } | null>(null);

  useEffect(() => {
    setLanguage((localStorage.getItem('library-language') as 'uz' | 'ru') || 'uz');
    const openFromPath = () => {
      const match = window.location.pathname.match(/^\/article\/([^/]+)\/?.*$/);
      if (!match) { setArticle(null); return; }
      const found = articles.find(item => item.id === match[1]);
      setArticle(found || null);
    };
    openFromPath();
    window.addEventListener('popstate', openFromPath);

    const intercept = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const anchor = target.closest('a[href^="/article/"]') as HTMLAnchorElement | null;
      if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventiveDefault?.();
      event.preventDefault();
      const id = anchor.pathname.split('/').filter(Boolean).pop();
      const found = articles.find(item => item.id === id);
      if (!found) return;
      window.history.pushState({}, '', anchor.pathname);
      setArticle(found);
      setProgress(0);
    };
    document.addEventListener('click', intercept);
    return () => { window.removeEventListener('popstate', openFromPath); document.removeEventListener('click', intercept); };
  }, [articles]);

  useEffect(() => {
    if (!article) return;
    const history = JSON.parse(localStorage.getItem('library-history') || '[]') as string[];
    const next = [article.id, ...history.filter(id => id !== article.id)].slice(0, 20);
    localStorage.setItem('library-history', JSON.stringify(next));
  }, [article]);

  useEffect(() => {
    if (!article) return;
    document.documentElement.style.setProperty('--drawer-size', `${fontSize}px`);
    const update = () => {
      const el = document.querySelector('.drawerScroll');
      if (!el) return;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (el.scrollTop / total) * 100)) : 0);
    };
    const el = document.querySelector('.drawerScroll');
    el?.addEventListener('scroll', update, { passive: true });
    return () => el?.removeEventListener('scroll', update);
  }, [article, fontSize]);

  useEffect(() => {
    const handleSelection = async () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (!text || text.length > 1200 || !article) return;
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      if (!range) return;
      const rect = range.getBoundingClientRect();
      setPopup({ x: rect.left + rect.width / 2, y: rect.bottom, text, translation: 'Translating…' });
      try {
        const response = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, target: language }) });
        const data = await response.json();
        setPopup(current => current ? { ...current, translation: data.translation || data.error || 'Translation unavailable.' } : null);
      } catch {
        setPopup(current => current ? { ...current, translation: 'Unable to reach the translation service.' } : null);
      }
    };
    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);
    return () => { document.removeEventListener('mouseup', handleSelection); document.removeEventListener('touchend', handleSelection); };
  }, [article, language]);

  const close = () => {
    setArticle(null);
    window.history.pushState({}, '', '/');
  };

  const changeLanguage = (next: 'uz' | 'ru') => {
    setLanguage(next);
    localStorage.setItem('library-language', next);
  };

  const bookmark = () => {
    if (!article) return;
    const stored = JSON.parse(localStorage.getItem('library-bookmarks') || '[]') as string[];
    const next = stored.includes(article.id) ? stored.filter(id => id !== article.id) : [...stored, article.id];
    localStorage.setItem('library-bookmarks', JSON.stringify(next));
  };

  const share = async () => {
    if (!article) return;
    const data = { title: article.title, text: article.subtitle, url: window.location.href };
    if (navigator.share) await navigator.share(data).catch(() => undefined);
    else await navigator.clipboard?.writeText(window.location.href);
  };

  return <AnimatePresence>
    {article && <motion.div className="articleDrawerShell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="drawerBackdrop" onClick={close} />
      <motion.article className={`articleDrawer ${dark ? 'drawerDark' : ''}`} initial={{ x: '100%', rotateY: -8 }} animate={{ x: 0, rotateY: 0 }} exit={{ x: '100%', rotateY: -8 }} transition={{ type: 'spring', damping: 32, stiffness: 260 }}>
        <div className="drawerProgress"><span style={{ width: `${progress}%` }} /></div>
        <header className="drawerTopbar">
          <button onClick={close} aria-label="Close article">← Library</button>
          <span>{article.category}</span>
          <div>
            <button onClick={() => setFontSize(v => Math.max(15, v - 1))} aria-label="Decrease font size">A−</button>
            <button onClick={() => setFontSize(v => Math.min(26, v + 1))} aria-label="Increase font size">A+</button>
            <button onClick={() => setDark(v => !v)} aria-label="Toggle dark reading mode">◐</button>
            <button onClick={bookmark} aria-label="Bookmark article">◇</button>
            <button onClick={share} aria-label="Share article">↗</button>
            <button onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()} aria-label="Toggle full screen">⛶</button>
          </div>
        </header>
        <div className="drawerLanguage"><label>Translate <select value={language} onChange={event => changeLanguage(event.target.value as 'uz' | 'ru')}><option value="uz">Uzbek</option><option value="ru">Russian</option></select></label></div>
        <div className="drawerScroll">
          <header className="drawerHeading"><p>{article.category}</p><h1>{article.title}</h1><h2>{article.subtitle}</h2><div><span>By {article.author}</span><span>{article.date}</span><span>{article.readTime} min read</span></div></header>
          <img className="drawerImage" src={article.image} alt="" />
          <div className="drawerLead"><p>{article.introduction}</p></div>
          <div className="drawerBody">{article.sections.map(section => <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}</div>
          <aside className="drawerReferences"><h2>References</h2>{article.references.map(reference => <p key={reference}>{reference}</p>)}</aside>
        </div>
      </motion.article>
      {popup && <div className="drawerTranslation" style={{ left: Math.min(window.innerWidth - 300, Math.max(12, popup.x - 140)), top: Math.min(window.innerHeight - 170, popup.y + 10) }}><button onClick={() => setPopup(null)}>×</button><small>Selected text</small><strong>{popup.text}</strong><p>{popup.translation}</p><button onClick={() => navigator.clipboard?.writeText(popup.translation)}>Copy</button></div>}
    </motion.div>}
  </AnimatePresence>;
}
