/* eslint-disable */
/*
 * Behaviour for solutionsMarkup.html, ported from the prototype's inline script.
 * initSolutions(root, opts) wires up the page inside `root` and returns a cleanup
 * function that removes every listener, timer, observer and animation frame.
 */
import { submitError } from '../shared/forms';

const SLUGS = ['iepf-claims', 'duplicate-share-certificates', 'demat-physical-shares', 'share-transfer-transmission',
  'nri-shareholder-assistance', 'legal-heir-probate-support', 'hereditary-claims', 'unclaimed-deposits-property'];

export function initSolutions(root, { html: markup, navigate, onOpenLogin, submitQuery, subscribe, param, content }) {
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
    if (href === '/solutions') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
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

const EXP=[
['Digital ecosystem','Keep asset discovery, documents, and claim progress together in one connected workspace.',[['Physical shares recovery','Convert lost share certificates to demat','Active'],['Unclaimed dividends','Claim dividends older than 7 years','Pending'],['IEPF claim','Recover shares transferred to IEPF','In Progress']],'Claim Progress','Documents verified',['Every holding in one place','Documents stored with your case','Live status for each claim']],
['Fast-track onboarding','Get started with a guided intake and a clear checklist of the information your case needs.',[['Basic details','Name, PAN and contact information','Done'],['Holder information','Original shareholder and folio details','Active'],['Document checklist','Know exactly what to upload next','Pending']],'Onboarding','Profile 2 of 3 complete',['Guided intake, step by step','Checklist built for your case','Free first consultation']],
['Assets discovery','Organize searches for shares, dividends, deposits, and other potentially unclaimed assets.',[['Shares and folios','Search folios across listed companies','Found'],['Unpaid dividends','Dividends unpaid for 7+ years','Pending'],['Deposits and other assets','Matured deposits and more','Searching']],'Asset Search','3 records found',['Search 2,000+ companies','Shares with IEPF or the company','Deposits, dividends and more']],
['Unclaimed wealth recovery','Understand the steps, records, and follow-ups involved in pursuing an eligible recovery claim.',[['Case review','Eligibility and records checked','Done'],['Application preparation','Forms and IEPF-5 filing support','Active'],['Institution follow-up','Company and RTA follow-ups','Pending']],'Claim Progress','Application filed',['Eligibility checked first','IEPF-5 and company filings','Follow-ups until credit']],
['Digital family tree','Organize family relationships and supporting records for claims involving legal heirs.',[['Original holder details','Details of the original shareholder','Done'],['Family relationships','Map legal heirs and nominees','Active'],['Supporting documents','Succession and heirship proofs','Pending']],'Family Tree','Legal heirs mapped',['Map heirs and nominees','Keep succession proofs together','Ready for transmission']],
['Customer support & legal services','Get coordinated customer support and guidance on legal paperwork relevant to your case.',[['Case coordination','One dedicated point of contact','Active'],['Legal documents','Affidavits, indemnities and more','In Progress'],['Status updates','Regular follow-up on your case','Pending']],'Expert Support','Case coordinator assigned',['One dedicated coordinator','Nationwide attorney network','Updates at every stage']]];
const EI=['mon','users','home'];
$('#pills').innerHTML=EXP.map((e,i)=>`<a href="#sol-${i+1}"><b>${i+1}</b>${esc(e[0])}</a>`).join('');
$('#items').innerHTML=EXP.map((e,i)=>`<article class="ai" id="sol-${i+1}" data-v="${i}"><span class="k">0${i+1} · Solution</span><h3>${esc(e[0])}</h3><p>${esc(e[1])}</p><ul>${e[5].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>`).join('');
$('#views').innerHTML=EXP.map((e,i)=>`<div class="view${i?'':' on'}" data-v="${i}">${e[2].map((r,k)=>`<div class="er"><i>${svg(EI[k],20)}</i><div><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div><em class="${r[2]==='Pending'?'pd':/Progress|Searching/.test(r[2])?'pg':''}">${r[2]}</em></div>`).join('')}<div class="efl"><i>✓</i><div><b>${esc(e[3])}</b><small>${esc(e[4])}</small></div></div></div>`).join('');
const ais=$$('.ai'),vs=$$('.view');
const aio=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const v=+en.target.dataset.v;ais.forEach(a=>a.classList.toggle('on',a===en.target));vs.forEach(x=>x.classList.toggle('on',+x.dataset.v===v))}),{rootMargin:'-45% 0px -45% 0px'});
ais.forEach(a=>aio.observe(a));ais[0].classList.add('on');
I.bld='<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>';I.card='<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20"/>';I.uplus='<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M19 8v6M16 11h6"/>';
const CI={c1:'globe',c2:'bld',c3:'card',c4:'uplus'};
const COL=[['c1','Cross-Border Desk','Individual & NRI investors','Indian Citizens & Global NRIs','Supporting domestic investors and NRIs across 6+ countries (USA, UK, UAE, Singapore, Australia) with zero-travel POA repatriation.','/nri'],['c2','RTA Compliance','Corporate & listed entities','Limited & Private Companies','Working directly with company registrars (RTAs like Link Intime, KFintech, Bigshare) and secretarial desks for share deduplication.','/contact'],['c3','Dormant Asset Tech','Banking & financial desks','Banks & Financial Institutions','Tracing inoperative savings accounts, matured fixed deposits, unclaimed insurance proceeds, and dormant mutual fund folios.','/contact'],['c4','Partner Program','Channel partner network','CAs, Advocates & Wealth Advisors','Strategic partnerships with Chartered Accountants, High Court advocates, and mutual fund distributors for collaborative client claims.','/become-associate']];
$('#cg').innerHTML=COL.map(c=>`<article class="cc rv"><div class="top"><i class="${c[0]}">${svg(CI[c[0]],30)}</i><span class="bd ${c[0]}">${c[1]}</span></div><small class="k">${esc(c[2])}</small><h3>${esc(c[3])}</h3><p>${esc(c[4])}</p><a href="${c[5]}"><span>Explore workflow</span><span>→</span></a></article>`).join('');

watchReveal();watchCounts();

  return () => {
    alive = false;
    cleanups.forEach((fn) => fn());
    if (window.MCspot === MCspot) delete window.MCspot;
    root.innerHTML = '';
  };
}
