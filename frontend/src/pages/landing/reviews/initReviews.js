/* eslint-disable */
/*
 * Behaviour for reviewsMarkup.html, ported from the prototype's inline script.
 * initReviews(root, opts) wires up the page inside `root` and returns a cleanup
 * function that removes every listener, timer, observer and animation frame.
 */
import { submitError } from '../shared/forms';
import { avatar } from '../shared/siteContent';

const SLUGS = ['iepf-claims', 'duplicate-share-certificates', 'demat-physical-shares', 'share-transfer-transmission',
  'nri-shareholder-assistance', 'legal-heir-probate-support', 'hereditary-claims', 'unclaimed-deposits-property'];

export function initReviews(root, { html: markup, navigate, onOpenLogin, submitQuery, subscribe, param, content }) {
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
    if (href === '/reviews') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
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

const CAT={iepf:'IEPF Claims',demat:'Demat of Physical Shares',nri:'NRI Assistance',legal:'Legal Heir Support',dup:'Duplicate Share Certificates',her:'Hereditary Claims',tr:'Share Transfer',un:'Unclaimed Assets',pt:'Partners'};
const R=C.reviews?C.reviews:[
{n:'Dr. Ramesh Kania',r:'USA NRI Investor',c:['nri','iepf'],k:'Titan, Reliance & SRF IEPF Recovery (₹42 Lakhs)',f:1,q:'MyClaim India recovered unclaimed shares from Titan, Reliance, and SRF Ltd. that I was unaware of after moving to the USA. They expertly handled the entire embassy attestation and zero-travel POA process. Truly exceptional service for NRIs!'},
{n:'Renuka Joshi',r:'Deceased Estate Legal Heir',c:['legal','demat','iepf'],k:'Escorts Kubota Demat & Pilani IEPF Recovery (₹28 Lakhs)',f:1,q:'I discovered that my late father\'s physical shares of Escorts Kubota needed dematerialization, and shares from Pilani Investment had gone to IEPF. With MyClaim India\'s high court succession support, we received the full credit directly in our demat account.'},
{n:'Jimmy Panthaki',r:'Shareholder, Surat',c:['dup'],k:'Flood Lost Shares Duplication (₹19 Lakhs)',f:1,q:'During the Surat flood, our original share certificates for DCW, Exide, and ACC were destroyed. MyClaim India managed FIR filings, newspaper ads, and company registrar interactions smoothly until duplicate shares were safely issued.'},
{n:'Abdulhaq Ismail Bismilla',r:'Client',c:['un'],q:'I was amazed to discover that my small investments from the 80s had turned into substantial holdings worth lakhs. I was unaware of these investments until MyClaim India helped me recover them. Their efficient service turned a surprise into a valuable asset.'},
{n:'Pravin Kapadia',r:'Client',c:['tr','dup','demat'],q:'I had share certificates for Grob Tea but found the transmission and duplication process very tiresome due to my age and health. MyClaim India took over and efficiently got my shares transferred to my Demat account effortlessly and quickly.'},
{n:'Bhupat Lakhwala',r:'Client',c:['her'],q:'My father bought ACC Ltd. shares in 1967, but I lost track of their status due to various corporate actions like bonuses, rights issues, and splits. MyClaim India expertly navigated these complexities and helped me reclaim the value of these shares.'},
{n:'Dr. Chandrakant Gurnani',r:'Client',c:['demat','iepf'],q:'After two years of struggling with Borosil Renewable shares and rejections, I was recommended to MyClaim India by my doctor group. They efficiently dematerialized my shares, uncovered additional IEPF shares of my father, and managed the entitlement report.'},
{n:'CA Rajesh Mehta',r:'Chartered Accountant Partner (Ahmedabad)',c:['pt'],k:'18+ Client Claims Referred · ₹1.2 Cr Recovered',q:'As a practicing CA, many of my HNIs have dormant shares or IEPF issues that we don\'t have bandwidth to handle. MyClaim India\'s partner desk provides an effortless referral tracking portal, high client satisfaction, and timely success commission.'},
{n:'Vikram Singhania',r:'Wealth Advisor & MFD (Mumbai)',c:['pt'],k:'Strategic Channel Associate · 25+ Successful Demats',q:'The best partner program for financial distributors. Their team takes complete ownership of legal heirship, probate, and physical share dematerialization, allowing me to unlock locked client portfolios seamlessly.'},
{n:'Advocate Sneha Parikh',r:'Succession & Legal Consultant (Surat)',c:['pt'],k:'Court & IEPF Legal Associate',q:'Collaborating with MyClaim India has expanded our legal practice. Their specialized technical knowledge of MCA rules combined with our court filings delivers unparalleled outcomes for complex family hereditary disputes.'}];
{const rs=$$('.rstats b[data-n]'),np=R.filter(x=>x.c[0]==='pt').length;[R.length-np,np].forEach((v,i)=>{if(rs[i]){rs[i].dataset.n=v;rs[i].textContent=v}})}
const ini=n=>n.replace(/^(Dr\.|CA|Advocate)\s+/,'').split(/\s+/).map(w=>w[0]).slice(0,2).join('');
const card=(x,feat)=>`<figure class="rc${x.c[0]==='pt'?' pt':''}${feat?' feat':''}" style="margin:0 0 22px"><div class="top"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span><span class="vf">${x.c[0]==='pt'?'Certified Partner':'Verified Claimant'}</span></div><blockquote>“${esc(x.q)}”</blockquote>${x.k?`<span class="case">${esc(x.k)}</span>`:''}<div class="tags">${x.c.map(c=>`<span>${CAT[c]}</span>`).join('')}</div><figcaption class="who">${avatar(ini(x.n),x.img)}<div><b>${esc(x.n)}</b><small>${esc(x.r)}</small></div></figcaption></figure>`;
/* filters */
const cnt=k=>R.filter(x=>x.c.includes(k)).length;
$('#filters').innerHTML=`<button type="button" aria-pressed="true" data-k="all">All Reviews<b>${R.length}</b></button>`+Object.keys(CAT).map(k=>`<button type="button" aria-pressed="false" data-k="${k}">${CAT[k]}<b>${cnt(k)}</b></button>`).join('');
let fk='all';
function render(){const list=R.filter(x=>fk==='all'||x.c.includes(fk));$('#grid').innerHTML=list.map((x,i)=>card(x,fk==='all'&&i===0)).join('')}
render();
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fk=b.dataset.k;$$('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
/* featured story deck */
/* no featured review: show the first three */
const FR=R.filter(x=>x.f),F=FR.length?FR:R.slice(0,3),deck=$('#deck');
deck.insertAdjacentHTML('afterbegin',F.map((x,i)=>`<div class="dk" data-p="${i}"><span class="stars">★★★★★</span><blockquote>“${esc(x.q)}”</blockquote><div class="who">${avatar(ini(x.n),x.img)}<div><b>${esc(x.n)}</b><small>${esc(x.r)}</small></div></div>${x.k?`<span class="case">${esc(x.k)}</span>`:''}</div>`).join(''));
const dks=$$('.dk');let dtop=0,hold=0;
function deckSet(){dks.forEach((d,i)=>{const p=(i-dtop+dks.length)%dks.length;d.dataset.p=p;d.setAttribute('aria-hidden',p!==0)})}
function next(dir){if(dks.length<2)return;const cur=dks[dtop];if(dir>0&&!still){cur.dataset.p='out';setTimeout(()=>{dtop=(dtop+1)%dks.length;deckSet()},350)}else{dtop=(dtop+dir+dks.length)%dks.length;deckSet()}}
deckSet();
$('#dnext').onclick=()=>{hold=Date.now()+9000;next(1)};$('#dprev').onclick=()=>{hold=Date.now()+9000;next(-1)};
if(!still)setInterval(()=>{if(Date.now()>hold&&!document.hidden)next(1)},5200);

watchReveal();watchCounts();

  return () => {
    alive = false;
    cleanups.forEach((fn) => fn());
    if (window.MCspot === MCspot) delete window.MCspot;
    root.innerHTML = '';
  };
}
