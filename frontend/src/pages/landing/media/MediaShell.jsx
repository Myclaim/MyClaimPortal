import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import resourcesMarkup from '../resources/resourcesMarkup.html?raw';
import '../resources/resources.css';
import './media.css';
import { subscribeNewsletter, submitError } from '../shared/forms';

/*
 * Site header and footer around the Media pages. The markup and styles are the
 * Resources page's own, so a menu change there shows here too.
 */
const markup = resourcesMarkup.replace(/href="#(blogs|news)"/g, 'href="/resources#$1"');
const HEADER = { __html: markup.slice(0, markup.indexOf('<header')) };
const FOOTER = { __html: markup.slice(markup.indexOf('<footer')) };
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

export default function MediaShell({ title, onOpenLogin, children }) {
  const rootRef = useRef(null);
  const navigate = useNavigate();
  const loginRef = useRef(onOpenLogin);
  loginRef.current = onOpenLogin;

  useEffect(() => {
    const prev = document.title;
    document.title = title;
    return () => { document.title = prev; };
  }, [title]);

  useEffect(() => {
    if (!document.getElementById(FONTS_ID)) {
      const link = document.createElement('link');
      link.id = FONTS_ID;
      link.rel = 'stylesheet';
      link.href = FONTS_HREF;
      document.head.appendChild(link);
    }
    const root = rootRef.current;
    const menu = root.querySelector('#mnav');
    const menuBtn = root.querySelector('.mbtn');
    const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
    const setDrop = (el) => root.querySelectorAll('.dd').forEach((d) => {
      d.classList.toggle('open', d === el);
      d.firstElementChild.setAttribute('aria-expanded', String(d === el));
    });
    const onClick = (e) => {
      const drop = e.target.closest('.ddb');
      if (drop) { const d = drop.parentElement; setDrop(d.classList.contains('open') ? null : d); return; }
      setDrop(null);
      if (e.target.closest('.mbtn')) { setMenu(menu.hidden); return; }
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      if (menu.contains(a)) setMenu(false);
      if (a.hasAttribute('data-login')) { e.preventDefault(); if (loginRef.current) loginRef.current(); return; }
      const href = a.getAttribute('href');
      if (href.startsWith('/') && !a.target) { e.preventDefault(); navigate(href); }
    };
    const onKey = (e) => { if (e.key === 'Escape') { setDrop(null); setMenu(false); } };
    const form = root.querySelector('#nl');
    const onSubscribe = async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      let err = root.querySelector('.nlerr');
      if (!err) {
        form.insertAdjacentHTML('afterend', '<p class="nlerr" role="alert" hidden></p>');
        err = root.querySelector('.nlerr');
      }
      btn.disabled = true;
      err.hidden = true;
      try {
        await subscribeNewsletter(form.querySelector('input').value, 'Website · Media footer');
        form.hidden = true;
        root.querySelector('#nlok').hidden = false;
      } catch (x) {
        btn.disabled = false;
        err.textContent = submitError(x);
        err.hidden = false;
      }
    };
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    form.addEventListener('submit', onSubscribe);
    return () => {
      root.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      form.removeEventListener('submit', onSubscribe);
    };
  }, [navigate]);

  return (
    <div className="mci-resources mci-media" ref={rootRef}>
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={HEADER} />
      <main>{children}</main>
      <div dangerouslySetInnerHTML={FOOTER} />
    </div>
  );
}
