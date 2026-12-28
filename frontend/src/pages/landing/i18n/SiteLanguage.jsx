import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { translateInside } from './translate';
import './siteLanguage.css';

/*
 * Language switch (English / Hindi) for all public pages; they render inside it.
 * The button is added to each page's header. The choice is remembered in the browser.
 */
const KEY = 'mci-lang';
const FONT_ID = 'mci-hindi-font';
const FONT = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Noto+Serif+Devanagari:wght@600;700;800&display=swap';

const saved = () => { try { return localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } };

export default function SiteLanguage() {
  const [lang, setLang] = useState(saved);
  const [dict, setDict] = useState(null);
  const box = useRef(null);
  const backTo = useRef(0); // where the visitor was when they switched
  const hindi = lang === 'hi';
  const waiting = hindi && !dict;

  // the Hindi text is only downloaded by visitors who choose it
  useEffect(() => {
    if (!hindi) return;
    if (!document.getElementById(FONT_ID)) {
      const link = Object.assign(document.createElement('link'), { id: FONT_ID, rel: 'stylesheet', href: FONT });
      document.head.appendChild(link);
    }
    if (!dict) import('./hi').then(setDict).catch(() => setLang('en'));
  }, [hindi, dict]);

  useEffect(() => {
    document.documentElement.lang = lang;
    return () => { document.documentElement.lang = 'en'; };
  }, [lang]);

  // before the pages fill themselves in, so visitors never see English flash by
  useLayoutEffect(() => {
    const el = box.current;
    if (waiting || !el) return undefined;
    const addButton = () => el.querySelectorAll('.nr1').forEach((bar) => {
      if (bar.querySelector('.langsw')) return;
      bar.insertAdjacentHTML('afterbegin', `<button type="button" class="langsw" data-no-tr lang="${hindi ? 'en' : 'hi'}" aria-label="${hindi ? 'Read this website in English' : 'यह वेबसाइट हिंदी में पढ़ें'}">${hindi ? 'English' : 'हिंदी'}</button>`);
    });
    addButton();
    const mo = new MutationObserver(addButton);
    mo.observe(el, { childList: true, subtree: true });
    const stop = hindi ? translateInside(el, dict) : null;
    return () => { mo.disconnect(); if (stop) stop(); };
  }, [waiting, hindi, dict]);

  useEffect(() => {
    if (waiting || !backTo.current) return undefined;
    const y = backTo.current;
    backTo.current = 0;
    const t = window.setTimeout(() => window.scrollTo({ top: y, behavior: 'instant' }), 60);
    return () => window.clearTimeout(t);
  }, [waiting, lang]);

  const onClick = (e) => {
    if (!e.target.closest('.langsw')) return;
    const next = hindi ? 'en' : 'hi';
    backTo.current = window.scrollY;
    try { localStorage.setItem(KEY, next); } catch { /* private browsing: applies to this visit */ }
    setLang(next);
  };

  if (waiting) return <div style={{ minHeight: '100vh' }} />;
  // the key rebuilds the page in English before it is translated (or shown as it is)
  return <div key={lang} ref={box} className={hindi ? 'lang-hi' : undefined} onClick={onClick}><Outlet /></div>;
}
