/* eslint-disable */
/*
 * Behaviour for nriMarkup.html, ported from the prototype's inline script.
 * initNri(root, opts) wires up the page inside `root` and returns a cleanup
 * function that removes every listener, timer, observer and animation frame.
 */
import { submitError } from '../shared/forms';

const SLUGS = ['iepf-claims', 'duplicate-share-certificates', 'demat-physical-shares', 'share-transfer-transmission',
  'nri-shareholder-assistance', 'legal-heir-probate-support', 'hereditary-claims', 'unclaimed-deposits-property'];

export function initNri(root, { html: markup, navigate, onOpenLogin, submitQuery, subscribe, param, content }) {
  root.innerHTML = markup;
  // content managed in the portal (Website Content); missing parts fall back to the built-in lists below
  const C = content || {};
  let alive = true;
  const cleanups = [];
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let MCspot = () => {};

  const setInterval = (f, ms) => { const id = window.setInterval(f, ms); cleanups.push(() => window.clearInterval(id)); return id; };
  const setTimeout = (f, ms) => { const id = window.setTimeout(f, ms); cleanups.push(() => window.clearTimeout(id)); return id; };
  const requestAnimationFrame = (f) => window.requestAnimationFrame((t) => { if (alive) f(t); });
  const addEventListener = (t, f, o) => { window.addEventListener(t, f, o); cleanups.push(() => window.removeEventListener(t, f, o)); };
  const docOn = (t, f, o) => { document.addEventListener(t, f, o); cleanups.push(() => document.removeEventListener(t, f, o)); };
  class IntersectionObserver extends window.IntersectionObserver {
    constructor(cb, o) { super(cb, o); cleanups.push(() => this.disconnect()); }
  }

  const html = document.documentElement;
  const prevScroll = [html.style.scrollBehavior, html.style.scrollPaddingTop];
  html.style.scrollPaddingTop = '84px';
  cleanups.push(() => { [html.style.scrollBehavior, html.style.scrollPaddingTop] = prevScroll; });
  // open at the top (or at the #section in the address), then scroll smoothly from here on
  const hashEl = location.hash && root.querySelector(location.hash);
  if (hashEl) window.setTimeout(() => hashEl.scrollIntoView(), 50); else window.scrollTo(0, 0);
  html.style.scrollBehavior = 'smooth';

  const onLinkClick = (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.hasAttribute('data-login')) { e.preventDefault(); onOpenLogin && onOpenLogin(); return; }
    const href = a.getAttribute('href');
    if (href.startsWith('#')) {
      const el = root.querySelector(href);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
      return;
    }
    if (href === '/nri') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (href.startsWith('/') && !a.target) { e.preventDefault(); navigate(href); }
  };
  root.addEventListener('click', onLinkClick);
  cleanups.push(() => root.removeEventListener('click', onLinkClick));

const fine=matchMedia('(hover:hover)').matches&&!still;
const I={doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5V4.5A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"/>',mon:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M7 8h7M7 12h4"/>',swap:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9.5A3.5 3.5 0 0 1 6.5 6H21"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1.5A3.5 3.5 0 0 1 17.5 18H3"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3.5 3.5 3.5 16.5 0 20M12 2c-3.5 3.5-3.5 16.5 0 20"/>',shield:'<path d="M12 22c5-2 8-5.5 8-10V5l-8-3-8 3v7c0 4.5 3 8 8 10z"/>',users:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.2a4 4 0 0 1 0 7.6M22 21v-2a4 4 0 0 0-3-3.8"/>',home:'<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-8h6v8"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',hand:'<path d="M8 13l3 3 7-7"/><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/>',rupee:'<path d="M6 4h12M6 9h12M6 4c5 0 8 1.5 8 5s-3 5-8 5l8 6"/>',bag:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',heart:'<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/>',scale:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 5.5a2.8 2.8 0 0 0 5 0zM19 8l-2.5 5.5a2.8 2.8 0 0 0 5 0z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',wave:'<path d="M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M3 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',wa:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2 1.8 3.8 4 4.6l1.2-1.1 2 .9c-.3 1-1.2 1.6-2.2 1.5-3.3-.4-6-3.1-6.4-6.4-.1-1 .5-1.9 1.5-2.2l.9 2z"/>',grow:'<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',gift:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S12 8 12 8zM12 8c2-4 6-4 6-1.5S12 8 12 8z"/>',percent:'<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',infinity:'<path d="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4z"/>',book:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/>',kit:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',plane:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',news:'<rect x="3" y="4" width="15" height="16" rx="2"/><path d="M18 8h3v10a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/>'};
const svg=(k,w,sw)=>`<svg viewBox="0 0 24 24" ${w?`width="${w}" height="${w}"`:''} fill="none" stroke="currentColor" stroke-width="${sw||1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
$$('[data-ic]').forEach(e=>e.innerHTML=svg(e.dataset.ic,+e.dataset.w||24,e.dataset.sw));

/* reading/scroll progress */
const prog=$('#prog');if(prog)addEventListener('scroll',()=>{const h=document.documentElement;prog.style.transform=`scaleX(${h.scrollTop/Math.max(1,h.scrollHeight-innerHeight)})`},{passive:true});

/* rotating headline word: <b id="rw" data-words="a|b|c"> */
const rw=$('#rw');if(rw&&!still){const W=rw.dataset.words.split('|');let wi=0;setInterval(()=>{wi=(wi+1)%W.length;rw.textContent=W[wi];rw.style.animation='none';void rw.offsetWidth;rw.style.animation=''},2600)}

/* 3D tilt on [data-tilt] */
if(fine)$$('[data-tilt]').forEach(c=>{const k=+c.dataset.tilt||7;c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*k+'deg');c.style.setProperty('--rx',(-(e.clientY-r.top)/r.height+.5)*k*.7+'deg')});c.addEventListener('pointerleave',()=>{c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')})});

/* cursor spotlight on .sc / .spot cards */
docOn('pointermove',e=>{const c=e.target.closest&&e.target.closest('.sc,.spot');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

/* magnetic primary buttons */
if(fine)$$('.btn.p.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});

/* count-up numbers: data-n data-p(prefix) data-s(suffix) */
const fmt=n=>n.toLocaleString('en-IN');
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,n=+el.dataset.n;cio.unobserve(el);if(still){el.textContent=(el.dataset.p||'')+fmt(n)+(el.dataset.s||'');return}let t0;const st=t=>{t0??=t;const p=Math.min((t-t0)/2000,1);el.textContent=(el.dataset.p||'')+fmt(Math.round(n*(1-Math.pow(1-p,4))))+(el.dataset.s||'');if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}),{threshold:.6});
function watchCounts(){$$('[data-n]').forEach(el=>cio.observe(el))}

/* FAQ accordion: .fq > button + .a */
docOn('click',e=>{const b=e.target.closest('.fq > button');if(!b)return;const it=b.parentElement,open=!it.classList.contains('on');it.parentElement.querySelectorAll('.fq').forEach(x=>{x.classList.remove('on');x.firstElementChild.setAttribute('aria-expanded',false)});if(open){it.classList.add('on');b.setAttribute('aria-expanded',true)}});
const faqHTML=list=>list.map((q,i)=>`<div class="fq${i?'':' on'}"><button type="button" aria-expanded="${!i}"><span>${esc(q[0])}</span><i>+</i></button><div class="a"><div><p>${esc(q[1])}</p></div></div></div>`).join('');

/* forms: <form data-ok="Title|Message with {name}"> — connect the marked line to your backend */
docOn('submit',async e=>{const f=e.target;if(!f.matches('form[data-ok]'))return;e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
const btn=f.querySelector('button[type=submit]')||f.querySelector('button');if(btn&&btn.disabled)return;
const data=Object.fromEntries(new FormData(f));
let ferr=f.querySelector('.ferr');if(!ferr){ferr=document.createElement('p');ferr.className='ferr';ferr.setAttribute('role','alert');if(btn)btn.insertAdjacentElement('afterend',ferr);else f.appendChild(ferr)}ferr.hidden=true;
const label=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Sending…'}
/* wait until the backend has saved it; on failure keep the form and say why */
try{await submitQuery(data)}catch(x){if(btn){btn.disabled=false;btn.textContent=label}if(alive){ferr.textContent=submitError(x);ferr.hidden=false}return}
if(!alive)return;
const [t,m]=f.dataset.ok.split('|');
f.innerHTML=`<div class="done" aria-live="polite"><i>${svg('check',38,2.6)}</i><b>${esc(t)}</b><p style="color:var(--mute);max-width:36ch">${esc(m).replace('{name}',esc(data.name||'there')).replace('{contact}',esc(data.contact||data.phone||''))}</p></div>`});
$('#nl')?.addEventListener('submit',async e=>{e.preventDefault();const f=$('#nl'),btn=f.querySelector('button'),input=f.querySelector('input');
let err=root.querySelector('.nlerr');if(!err){f.insertAdjacentHTML('afterend','<p class="nlerr" role="alert" hidden></p>');err=root.querySelector('.nlerr')}
if(btn.disabled)return;btn.disabled=true;err.hidden=true;
try{await subscribe(input.value)}catch(x){btn.disabled=false;if(alive){err.textContent=submitError(x);err.hidden=false}return}
if(!alive)return;f.hidden=true;$('#nlok').hidden=false});

/* reveal on scroll (call after rendering dynamic content) */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.12});
function watchReveal(){$$('.rv:not(.in)').forEach(el=>rio.observe(el))}

/* scroll-lit paragraph: <p class="reveal" data-hl="word|word"> */
$$('.reveal').forEach(rv=>{const HL=new RegExp('^('+(rv.dataset.hl||'^$')+')','i');rv.innerHTML=rv.textContent.trim().split(/\s+/).map(w=>`<span${HL.test(w)?' class="hl"':''}>${esc(w)} </span>`).join('');const ws=[...rv.children];
if(still){ws.forEach(s=>s.classList.add('on'));return}
const tick=()=>{const r=rv.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));const n=Math.round(p*ws.length);ws.forEach((s,i)=>s.classList.toggle('on',i<n))};addEventListener('scroll',tick,{passive:true});tick()});


/* ---- site header: dropdowns, mobile menu, Free IEPF Search spotlight ---- */
(()=>{
const q=$,qa=$$;
qa('.dd .ddb').forEach(b=>b.addEventListener('click',e=>{const d=b.parentElement,o=!d.classList.contains('open');qa('.dd.open').forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')});if(o){d.classList.add('open');b.setAttribute('aria-expanded','true')}e.stopPropagation()}));
docOn('click',e=>{if(!e.target.closest('.dd'))qa('.dd.open').forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')})});
const mb=q('.mbtn'),mn=q('#mnav');
if(mb)mb.addEventListener('click',()=>{const o=mn.hidden;mn.hidden=!o;mb.setAttribute('aria-expanded',String(o))});
if(mn)mn.addEventListener('click',e=>{if(e.target.closest('a')){mn.hidden=true;mb.setAttribute('aria-expanded','false')}});
docOn('keydown',e=>{if(e.key==='Escape'){qa('.dd.open').forEach(x=>x.classList.remove('open'));if(mn)mn.hidden=true;unspot()}});
/* spotlight: only on the page that has the search form */
const st=q('#scanner'),cta=q('.mcta');
let ov=null;
function ensure(){if(!st||q('.callout'))return;st.insertAdjacentHTML('beforeend','<div class="callout" role="status"><button type="button" class="x" aria-label="Close">×</button><b>Free IEPF search</b>Fill in your details here. We search 500+ companies and IEPF for you, at no cost.</div>');q('.callout .x').addEventListener('click',()=>{st.classList.remove('attn');unspot()});ov=document.createElement('div');ov.className='spot-ov';(st.closest('.hero')||document.body).appendChild(ov);ov.addEventListener('click',unspot)}
function spot(){if(!st)return;ensure();st.classList.add('lit');ov.classList.add('on');const f=q('#fn');setTimeout(()=>{try{f&&f.focus({preventScroll:true})}catch(e){}},500)}
function unspot(){if(!st||!ov)return;st.classList.remove('lit');ov.classList.remove('on')}
MCspot=window.MCspot=()=>{if(st){st.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(spot,450)}};
if(st){
ensure();
st.addEventListener('input',()=>{unspot();st.classList.remove('attn')},{once:true});
/* gentle highlight for every new visitor */
let seen=false;try{seen=sessionStorage.getItem('mcSeen')==='1';sessionStorage.setItem('mcSeen','1')}catch(e){}
if(!seen)setTimeout(()=>{st.classList.add('attn');setTimeout(()=>st.classList.remove('attn'),9000)},1400);
if(location.hash==='#scanner')setTimeout(window.MCspot,300);
if(cta)new IntersectionObserver(es=>cta.classList.toggle('hide',es[0].isIntersecting),{threshold:.25}).observe(st);
}
})();

/* ---------- this page ---------- */


/* ---- flags (simplified, drawn as SVG) ---- */
const FLAG={
in:'<rect width="60" height="20" fill="#FF9933"/><rect y="20" width="60" height="20" fill="#fff"/><rect y="40" width="60" height="20" fill="#138808"/><circle cx="30" cy="30" r="7" fill="none" stroke="#000080" stroke-width="1.6"/><circle cx="30" cy="30" r="1.6" fill="#000080"/>',
us:[...Array(13)].map((_,i)=>`<rect y="${i*60/13}" width="60" height="${60/13+.1}" fill="${i%2?'#fff':'#B22234'}"/>`).join('')+'<rect width="30" height="32.3" fill="#3C3B6E"/>'+[...Array(12)].map((_,i)=>`<circle cx="${5+(i%4)*7}" cy="${6+Math.floor(i/4)*9}" r="1.4" fill="#fff"/>`).join(''),
uk:'<rect width="60" height="60" fill="#012169"/><path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="12"/><path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" stroke-width="4"/><path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="18"/><path d="M30 0V60M0 30H60" stroke="#C8102E" stroke-width="10"/>',
ae:'<rect width="60" height="20" fill="#00732F"/><rect y="20" width="60" height="20" fill="#fff"/><rect y="40" width="60" height="20" fill="#000"/><rect width="18" height="60" fill="#FF0000"/>',
sg:'<rect width="60" height="30" fill="#EF3340"/><rect y="30" width="60" height="30" fill="#fff"/><circle cx="20" cy="15" r="9" fill="#fff"/><circle cx="23.5" cy="15" r="8.4" fill="#EF3340"/>'+[[31,9],[36,12.5],[34.5,18],[28,18],[26.5,12.5]].map(([x,y])=>`<circle cx="${x-2}" cy="${y-1}" r="1.5" fill="#fff"/>`).join(''),
ca:'<rect width="60" height="60" fill="#fff"/><rect width="15" height="60" fill="#D52B1E"/><rect x="45" width="15" height="60" fill="#D52B1E"/><path d="M30 13l3 6 4-2-1 9 5-5 1 3 5-1-2 6 2 1-9 7 1 4-8-1v8h-2v-8l-8 1 1-4-9-7 2-1-2-6 5 1 1-3 5 5-1-9 4 2z" fill="#D52B1E"/>',
au:'<rect width="60" height="60" fill="#012169"/><g transform="scale(.5)"><path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="12"/><path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" stroke-width="4"/><path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="18"/><path d="M30 0V60M0 30H60" stroke="#C8102E" stroke-width="10"/></g><circle cx="15" cy="45" r="4" fill="#fff"/>'+[[44,14],[52,26],[44,48],[38,30],[49,36]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===4?1.4:2.4}" fill="#fff"/>`).join('')};
const flagSVG=k=>`<svg viewBox="0 0 60 60" aria-hidden="true"><defs><clipPath id="fc-${k}-${Math.random().toString(36).slice(2,7)}"><circle cx="30" cy="30" r="30"/></clipPath></defs>${FLAG[k]}</svg>`.replace(/<defs>.*?<\/defs>/,'');
$$('[data-flag]').forEach(i=>i.innerHTML=flagSVG(i.dataset.flag));
const FR=['in','us','uk','ae','sg','ca','au'],FN={in:'India',us:'USA',uk:'United Kingdom',ae:'UAE',sg:'Singapore',ca:'Canada',au:'Australia'};
$('#ftrk').innerHTML=[...FR,...FR,...FR,...FR].map(k=>`<span title="${FN[k]}">${flagSVG(k)}</span>`).join('');

/* ---- rotating dotted globe (land data: Natural Earth 110m via world-atlas, sampled to a 2° grid) ---- */
(()=>{
const LAND='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOh/gP8DAAAAAAAAAAAAAAAAAAAAAAD8/////wEAKAAAAAAHAAAAAAAAAABAzP////8fAPAHAAAA4AMAAAAAAAAA4AjNh////wAAJgAADADwAwAAAAAAAADwUT8A/v8PAAAAADwA/n8AuAAAAAAA8LfvD8D/fwAAAAAwIPz//wMHABDABwD50/4H/P8HAAAcAIP//////z8AAf/////v/8H/fwDg7////////////xfw//////4f/P8HAP7+//////////9/Af/////v/8H/fwDg7////////////wfw/////xgc8AEAAP7+//////////9/AP////8HeAAcAADw5////////////QHgBf//f4AvAAAAAH78/////////0UAACyA//8/+AcAAIBB4/////////8ADwAwAPD//5//AQAANNz/////////B3AAAAAA/v///T8AAGD3//////////8DAwAAAMD/////AwAA8P//////////PwAAAAAA+P///2UAAAD///////////8CAAAAAAD///8/BAAA4P//////////JwAAAAAA8P///wMAAAD+/+nz/////z8AAAAAAAD///8HAAAA/tkPPP//////MQAAAAAA8P//fwAAAOBH/f/n/////wcBAAAAAAD///8BAAAAPkT7f/7///8xEAAAAAAA4P//DwAAAMB5AP//////P8YBAAAAAAD8//8AAAAA+A8A//////8jDwAAAAAAgP//AwAAAMD/Efj/////fxgAAAAAAADw/z8AAAAA/v////////8HAAAAAAAAAPwXAwAAAOD////7////fwAAAAAAAACgPyAAAACA//9/f/////8DAAAAAAAAAPQBAAAAAPz///8v////PwAAAAAAAAAAHiAAAADA/////g////8EAAAAAAAAAOBjGAAAAPz//99/4D//AgAAAAAAAAAAvAMGAADA/////Qf84BcAAAAAAAAAAIA/AAAAAPz//78/wAf+QAAAAAAAAAAAAA8AAADg////+wA4gB8EAAAAAAAAAADgAAAAAP7///8BgAP4wQAAAAAAAAAAAAgeAADA////fwAwgAwIAAAAAAAAAAAA/w8AAPj///8HAAUIAAEAAAAAAAAAAID/AQAA////fwBAAAEQAAAAAAAAAAAA+P8AAODj//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMMBAAAAAAAAAAAA/P8BAADA//8AAAA43wIAAAAAAAAAAMD/fwAAAPz/BwAAAOMFAQAAAAAAAAAA/P8/AACA/z8AAABgbvADAAAAAAAAAMD//w8AAPD/AwAAAAQAfAIAAAAAAAAA/P//AQAA/z8AAACAA4APAAAAAAAAAID//x8AAPD/AwAAAAAWkAEAAAAAAAAA+P//AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8GAAAAAD8GAAAAAAAAAAD//wcAAPD/cwAAAAD4fwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8PAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8fAAAA/g8DAAAA+P8/AAAAAAAAAAD8PwAAAOB/EAAAAID//wMAAAAAAAAAwP8DAAAA/gcAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAf/gMAAAAAAAAAwH8AAAAAAAAAAAAAEIA/AAAAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4B8AAAAAAAAAAAAAAAAAAAYAAAAAAAB+AAAAAAAAAAAAAAAAgAAQAAAAAAAA4AMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA8AEAAAAAAAAAAAAAAAAAQAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAAAAAAAA8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAD8APj///8HAAAAAAAAAAA0AAAAAADA/f/g/////x8AAAAAAAAA4AcAAKD/////z///////fwAAAAAA+E/+AADA//////////////8HAAD+/////wcAAP//////////////HwAA//////8HAMD///////////////8AAPL/////BwAO////////////////DwAA/v//////eP7//////////////38AAOD/////////////////////////P4AD+P////////////////////////8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const bin=atob(LAND),W=180,H=90,P=[];
for(let i=0;i<W*H;i++)if(bin.charCodeAt(i>>3)>>(i&7)&1){const lat=(90-(Math.floor(i/W)+.5)*2)*Math.PI/180,lon=(-180+(i%W+.5)*2)*Math.PI/180;P.push([lat,lon])}
const D=Math.PI/180;
const HUB=[21.17,72.83],SPOTS=[[39,-98],[56,-106],[54,-2],[24.4,54.4],[1.35,103.8],[-25,134]];
const wrap=$('#globeW'),cv=$('#globe'),g=cv.getContext('2d');
let w,h,R,cx,cy,dpr,rot=-40*D,tilt=-18*D,vel=.0016,drag=null,run=true,t0=0;
function size(){dpr=Math.min(devicePixelRatio||1,2);w=wrap.clientWidth;h=wrap.clientHeight;cv.width=w*dpr;cv.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0);R=Math.min(w*(w<600?.66:.46),h*.82,640);cx=w/2;cy=R+Math.max(16,h*.06)}
function proj(lat,lon){const cl=Math.cos(lat),l=lon+rot;const x=cl*Math.sin(l),y0=Math.sin(lat),z0=cl*Math.cos(l);const y=y0*Math.cos(tilt)-z0*Math.sin(tilt),z=y0*Math.sin(tilt)+z0*Math.cos(tilt);return[x,y,z]}
function draw(t){
g.clearRect(0,0,w,h);
const sg=g.createRadialGradient(cx-R*.35,cy-R*.45,R*.1,cx,cy,R);sg.addColorStop(0,'#F4F8FF');sg.addColorStop(.55,'#E2EDF8');sg.addColorStop(1,'#CFE3EC');
g.fillStyle=sg;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=6;g.beginPath();g.arc(cx,cy,R-3,0,7);g.stroke();
const ds=Math.max(1.2,R*.0078);
for(const[lat,lon]of P){const[x,y,z]=proj(lat,lon);if(z<=0)continue;const X=cx+R*x,Y=cy-R*y;if(Y>h+4)continue;
const k=(x+1)/2;const r=Math.round(96+k*(110-96)),gg=Math.round(150+k*(205-150)),b=Math.round(225-k*(225-170));
g.fillStyle=`rgba(${r},${gg},${b},${(.25+.6*z).toFixed(2)})`;g.beginPath();g.arc(X,Y,ds*(.6+.4*z),0,7);g.fill()}
/* arcs from Surat to each country */
const hub=[HUB[0]*D,HUB[1]*D];const hv=v3(hub);
g.lineWidth=2;g.setLineDash([6,8]);g.lineDashOffset=-(t/40)%14;
for(const s of SPOTS){const sv=v3([s[0]*D,s[1]*D]);const om=Math.acos(Math.max(-1,Math.min(1,dot(hv,sv))));g.beginPath();let pen=false;
for(let i=0;i<=40;i++){const f=i/40,a=Math.sin((1-f)*om)/Math.sin(om),b=Math.sin(f*om)/Math.sin(om);const p=[hv[0]*a+sv[0]*b,hv[1]*a+sv[1]*b,hv[2]*a+sv[2]*b];const lift=1+.1*Math.sin(Math.PI*f)*Math.min(1,om);
const lat=Math.asin(p[1]/Math.hypot(...p)),lon=Math.atan2(p[0],p[2]);const[x,y,z]=proj(lat,lon);if(z<.03){pen=false;continue}const X=cx+R*x*lift,Y=cy-R*y*lift;pen?g.lineTo(X,Y):g.moveTo(X,Y);pen=true}
g.strokeStyle='rgba(45,190,108,.75)';g.stroke()}
g.setLineDash([]);
const pulse=(t/1600)%1;
for(const s of [HUB,...SPOTS]){const[x,y,z]=proj(s[0]*D,s[1]*D);if(z<=0)continue;const X=cx+R*x,Y=cy-R*y,hubb=s===HUB;
g.fillStyle=hubb?'rgba(245,165,36,'+(.35*(1-pulse))+')':'rgba(242,88,74,'+(.3*(1-pulse))+')';g.beginPath();g.arc(X,Y,6+pulse*16,0,7);g.fill();
g.fillStyle=hubb?'#F5A524':'#F2584A';g.beginPath();g.arc(X,Y,5.5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}
}
function v3([lat,lon]){return[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function frame(t){requestAnimationFrame(frame);if(!run)return;const dt=Math.min(t-(t0||t),50);t0=t;if(!drag)rot+=vel*dt*.06;draw(t)}
wrap.addEventListener('pointerdown',e=>{drag={x:e.clientX,r:rot};wrap.setPointerCapture(e.pointerId)});
wrap.addEventListener('pointermove',e=>{if(drag){rot=drag.r+(e.clientX-drag.x)/R*1.2;if(still)draw(0)}});
const end=()=>drag=null;wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);
size();addEventListener('resize',()=>{size();draw(0)});
new IntersectionObserver(es=>run=es[0].isIntersecting&&!still).observe(wrap);
draw(0);if(!still)requestAnimationFrame(frame);
})();

/* countries orbit the search card */
(()=>{const g=$('.globe'),cs=$$('.cty');let T=0,last=0,run=true;
function frame(t){requestAnimationFrame(frame);if(!run)return;const dt=Math.min(t-last,50);last=t;T+=dt*.00012;const R=g.clientWidth*(innerWidth<1500?.44:.5),Ry=g.clientHeight*.5;
cs.forEach((c,i)=>{const a=T+i*Math.PI/3;c.style.transform=`translate(${(Math.cos(a)*R).toFixed(1)}px,${(Math.sin(a)*Ry).toFixed(1)}px) translate(-50%,-50%)`})}
new IntersectionObserver(es=>run=es[0].isIntersecting).observe(g);
if(still){run=true;frame(0);run=false}else requestAnimationFrame(frame)})();

/* reasons: pick to add to the query */
const RS=['Lost certificates or documents','Succession after the death of an investor','Signature mismatch','Issue of duplicate documents','Conversion of physical shares to demat','Change of address','Company name change, amalgamation, merger or unlisting','Matured insurance or in-operative bank account','Name correction'];
$('#cloud').innerHTML=RS.map((r,i)=>`<button type="button" data-i="${i}" aria-pressed="false"><i>+</i>${esc(r)}</button>`).join('');
const picked=new Set();
$('#cloud').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=RS[b.dataset.i];
if(picked.has(r)){picked.delete(r);b.classList.remove('pk');b.setAttribute('aria-pressed',false);b.firstChild.textContent='+'}else{picked.add(r);b.classList.add('pk');b.setAttribute('aria-pressed',true);b.firstChild.textContent='✓'}
const ta=$('#q-mes');if(ta){ta.value=picked.size?'My situation: '+[...picked].join('; ')+'.':''}
$('#picked').textContent=picked.size?`${picked.size} added to your query. `:'';
if(picked.size&&!$('#picked a')){$('#picked').insertAdjacentHTML('beforeend','<a href="#query" style="text-decoration:underline">Go to the form ↓</a>')}});

/* services */
const SVC=[['doc','IEPF Claims','Recover shares and dividends transferred to the IEPF Authority.'],['copy','Duplicate Issue of Shares','Replace lost, damaged or missing share certificates.'],['mon','Demat of Physical Shares','Convert paper share certificates into demat holdings.'],['swap','Transfer & Transmission of Shares','Complete ownership changes and legal-heir transfers.'],['globe','NRI Assistance','Reclaim Indian investments from abroad, without travelling.'],['shield','Legal Support & Probate','Succession, probate and the legal paperwork in between.'],['users','Hereditary Claims','Claim investments that belonged to a family member who has passed away.'],['home','Unknown Property & Fixed Deposit Claims','Trace and reclaim forgotten deposits and property.']];
$('#svc').innerHTML=SVC.map((s,i)=>`<article class="sc rv"><span class="no">0${i+1}</span>${svg(s[0])}<h3>${esc(s[1])}</h3><p>${esc(s[2])}</p><a class="rm" href="/#what-we-do">READ MORE <span>→</span></a></article>`).join('');

/* FAQ */
$('#fl').innerHTML=faqHTML([
['Can NRIs use your recovery services remotely?','Yes! We serve clients across 6+ countries (USA, UK, UAE, Singapore, Canada, Australia). All procedures, including zero-travel Power of Attorney and embassy attestations, are handled without requiring you to fly to India.'],
['What documents are required to start a claim?','Basic documents include your PAN card, Aadhaar card, bank passbook or cancelled cheque, and share certificates or demat account statements. If original certificates are lost, we guide you through FIR and indemnity paperwork.'],
['How much does MyClaim India charge for its services?','We operate on a transparent success-fee model. You pay only when we successfully recover and credit your funds/shares. There are zero upfront service fees.'],
['How long does the claim recovery process take?','Simple unclaimed dividend recoveries typically take 30-60 days. IEPF claims usually take 60-90 days after document submission. Our team keeps you updated at every stage.'],
['Can you recover shares lying unclaimed for 20-30 years?','Yes. We specialize in historical recovery, including paper certificates of merged or renamed companies (e.g., Brooke Bond, Pond\'s, Lipton into HUL, or legacy Reliance and Tata folios).'],
['What if the original shareholder has passed away?','We manage full transmission and legal succession, assisting with Legal Heir Certificates, Succession Certificates, Letter of Administration, and family NOCs.']]);

watchReveal();watchCounts();

  return () => {
    alive = false;
    cleanups.forEach((fn) => fn());
    if (window.MCspot === MCspot) delete window.MCspot;
    root.innerHTML = '';
  };
}
