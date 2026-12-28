/* eslint-disable */
/*
 * Behaviour for homeMarkup.html, ported from the prototype's inline scripts.
 * initHome(root, opts) wires up the page inside `root` and returns a cleanup
 * function that removes every listener, timer, observer and animation frame.
 */
import { CERTS } from './certs';
import { submitError } from '../shared/forms';
import { avatar } from '../shared/siteContent';
import { DEFAULT_POSTS } from '../shared/defaultPosts';

// "View demo" button: paste the YouTube link between the quotes.
// While it is empty the button goes to the "how it works" section of this page.
const DEMO_VIDEO = '';

export function initHome(root, { html: markup, navigate, onOpenLogin, submitLead, subscribe, content, loadMedia }) {
  // Fresh DOM on every init, so listeners from a previous mount die with the old nodes.
  root.innerHTML = markup;
  let alive = true;
  // testimonials managed in the portal (Website Content); falls back to the built-in ones below
  const C = content || {};
  const cleanups = [];
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let MCspot = () => {};

  // Tracked versions of the browser globals the prototype code uses.
  const setInterval = (f, ms) => { const id = window.setInterval(f, ms); cleanups.push(() => window.clearInterval(id)); return id; };
  const setTimeout = (f, ms) => { const id = window.setTimeout(f, ms); cleanups.push(() => window.clearTimeout(id)); return id; };
  const requestAnimationFrame = (f) => window.requestAnimationFrame((t) => { if (alive) f(t); });
  const addEventListener = (t, f, o) => { window.addEventListener(t, f, o); cleanups.push(() => window.removeEventListener(t, f, o)); };
  const docOn = (t, f, o) => { document.addEventListener(t, f, o); cleanups.push(() => document.removeEventListener(t, f, o)); };
  class IntersectionObserver extends window.IntersectionObserver {
    constructor(cb, o) { super(cb, o); cleanups.push(() => this.disconnect()); }
  }

  // Real <html> gets the prototype's smooth scrolling while the page is mounted.
  const html = document.documentElement;
  const prevScroll = [html.style.scrollBehavior, html.style.scrollPaddingTop];
  html.style.scrollPaddingTop = '84px';
  cleanups.push(() => { [html.style.scrollBehavior, html.style.scrollPaddingTop] = prevScroll; });
  // arriving from another page: open at the top, or at the #section in the address (#scanner is handled below)
  const hashEl = location.hash && location.hash !== '#scanner' && root.querySelector(location.hash);
  if (hashEl) window.setTimeout(() => hashEl.scrollIntoView(), 50); else if (location.hash !== '#scanner') window.scrollTo(0, 0);
  html.style.scrollBehavior = 'smooth';

  // Links: in-page anchors scroll, app routes go through React Router.
  const onLinkClick = (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.hasAttribute('data-login')) { e.preventDefault(); onOpenLogin && onOpenLogin(); return; }
    const href = a.getAttribute('href');
    if (href === '#scanner') { e.preventDefault(); MCspot(); return; }
    if (href.startsWith('#')) {
      const el = root.querySelector(href);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
      return;
    }
    if (href === '/') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (href.startsWith('/') && !a.target) { e.preventDefault(); navigate(href); }
  };
  root.addEventListener('click', onLinkClick);
  cleanups.push(() => root.removeEventListener('click', onLinkClick));

  // ---------------- page ----------------
/* hero: "IEPF claims." types itself in several languages, then the other services */
(()=>{const el=$('#tyw');if(!el||still)return;const box=el.parentNode;
// Hindi version of the site: Hindi phrases that complete "वापस पाएँ अपने … आसान तरीके से"
const HINDI=root.closest('.lang-hi')&&['IEPF में गए शेयर','खोए हुए शेयर','डुप्लीकेट शेयर','बकाया डिविडेंड','कागज़ी शेयर','पुराने निवेश'].map(x=>['hi',x]);
const WORDS=HINDI||[['en','IEPF claims.'],['hi','IEPF क्लेम्स.'],['mr','IEPF दावे.'],['gu','IEPF ક્લેઈમ્સ.'],['ta','IEPF க்ளைம்ஸ்.'],['kn','IEPF ಕ್ಲೇಮ್ಸ್.'],
['en','Lost shares.'],['en','Duplicate shares.'],['en','Unclaimed dividends.'],['en','Transmission of shares.'],['en','NRI assistance.'],['en','Legal support.']];
// whole letters (with their matras), so a half-formed character never shows
const split=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):[...s];
const W=WORDS.map(([l,s])=>[l,split(s)]);
let w=0,n=W[0][1].length;
const show=()=>{el.textContent=W[w][1].slice(0,n).join('')};
// long phrases get a smaller size so they stay on one line
const fit=()=>{el.lang=W[w][0];el.style.fontSize='';el.textContent=WORDS[w][1];const r=box.clientWidth*.93/el.getBoundingClientRect().width;if(r<1)el.style.fontSize=r.toFixed(3)+'em';show()};
const erase=()=>{if(n>0){n--;show();setTimeout(erase,45)}else{w=(w+1)%W.length;fit();setTimeout(type,300)}};
const type=()=>{n++;show();if(n<W[w][1].length)setTimeout(type,110);else setTimeout(erase,1600)};
if(HINDI)fit();
setTimeout(erase,2000)})();

/* certificate marquee (moves right to left) */
$('#mq').innerHTML=[...CERTS,...CERTS].map(c=>`<figure class="cert"><img alt="" loading="lazy" decoding="async" src="${c.src}"><figcaption>${esc(c.name)}</figcaption></figure>`).join('');

/* counters */
const S='/landing/stats/'; // stat icons are served from the project (public/landing/stats)
const STATS=[[1500,'','+','Clients served','clients'],[11500,'','+','Client interactions','interactions'],[90,'','+','Pin codes served','pincodes'],[6,'','+','Countries served','countries'],[500,'₹','+ Cr','Amount reclaimed in Cr','rupee'],[30,'','+','Professional experience','briefcase']];
$('#stats').innerHTML=STATS.map(s=>`<div class="stat"><img src="${S+s[4]}.jpg" alt="" loading="lazy" onerror="this.outerHTML='<div class=ph>✦</div>'"><b class="num" data-n="${s[0]}" data-p="${s[1]}" data-s="${s[2]}">${s[1]}0${s[2]}</b><span>${s[3]}</span></div>`).join('');
const fmt=n=>n.toLocaleString('en-IN');
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,n=+el.dataset.n;cio.unobserve(el);
if(still){el.textContent=el.dataset.p+fmt(n)+el.dataset.s;return}
let t0;const step=t=>{t0??=t;const p=Math.min((t-t0)/1800,1);el.textContent=el.dataset.p+fmt(Math.round(n*(1-Math.pow(1-p,3))))+el.dataset.s;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.5});
$$('[data-n]').forEach(el=>cio.observe(el));

/* testimonials */
const TEST=C.testimonials?C.testimonials:{client:[
["MyClaim India recovered unclaimed shares from Titan, Reliance, and SRF Ltd. that I was unaware of after moving to the USA. They expertly handled the entire embassy attestation and zero-travel POA process. Truly exceptional service for NRIs!","RK","Dr. Ramesh Kania","USA NRI Investor","Titan, Reliance & SRF IEPF Recovery (₹42 Lakhs)"],
["I discovered that my late father's physical shares of Escorts Kubota needed dematerialization, and shares from Pilani Investment had gone to IEPF. With MyClaim India's high court succession support, we received the full credit directly in our demat account.","RJ","Renuka Joshi","Deceased Estate Legal Heir","Escorts Kubota Demat & Pilani IEPF Recovery (₹28 Lakhs)"],
["During the Surat flood, our original share certificates for DCW, Exide, and ACC were destroyed. MyClaim India managed FIR filings, newspaper ads, and company registrar interactions smoothly until duplicate shares were safely issued.","JP","Jimmy Panthaki","Shareholder, Surat","Flood Lost Shares Duplication (₹19 Lakhs)"]],
partner:[
["As a practicing CA, many of my HNIs have dormant shares or IEPF issues that we don't have bandwidth to handle. MyClaim India's partner desk provides an effortless referral tracking portal, high client satisfaction, and timely success commission.","RM","CA Rajesh Mehta","Chartered Accountant Partner (Ahmedabad)","18+ Client Claims Referred · ₹1.2 Cr Recovered"],
["The best partner program for financial distributors. Their team takes complete ownership of legal heirship, probate, and physical share dematerialization, allowing me to unlock locked client portfolios seamlessly.","VS","Vikram Singhania","Wealth Advisor & MFD (Mumbai)","Strategic Channel Associate · 25+ Successful Demats"],
["Collaborating with MyClaim India has expanded our legal practice. Their specialized technical knowledge of MCA rules combined with our court filings delivers unparalleled outcomes for complex family hereditary disputes.","SP","Advocate Sneha Parikh","Succession & Legal Consultant (Surat)","Court & IEPF Legal Associate"]]};
let tKind='client',tOn=0,tHold=0;
function tDraw(){$('#tg').innerHTML=TEST[tKind].map((t,i)=>`<figure class="tc${i===tOn?' on':''}" data-i="${i}" style="margin:0"><div class="top"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span><span class="vf">${tKind==='client'?'Verified Claimant':'Certified Partner'}</span></div><blockquote>"${esc(t[0])}"</blockquote><figcaption><div class="who">${avatar(t[1],t[5])}<div><b>${esc(t[2])}</b><small>${esc(t[3])}</small></div></div></figcaption>${t[4]?`<div class="case">${esc(t[4])}</div>`:''}</figure>`).join('')}
function tSet(i){tOn=i;$$('.tc').forEach((c,k)=>c.classList.toggle('on',k===i))}
tDraw();
$('#tg').addEventListener('pointerover',e=>{const c=e.target.closest('.tc');if(c){tHold=Date.now()+6000;tSet(+c.dataset.i)}});
$('#tg').addEventListener('click',e=>{const c=e.target.closest('.tc');if(c){tHold=Date.now()+6000;tSet(+c.dataset.i)}});
$$('.seg button').forEach(b=>b.addEventListener('click',()=>{tKind=b.dataset.t;tOn=0;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));tDraw()}));
if(!still)setInterval(()=>{if(Date.now()>tHold)tSet((tOn+1)%Math.max(1,TEST[tKind].length))},4500);

/* what we do */
const I={doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.500V4.500A2.500 2.500 0 0 1 4.500 2h8A2.500 2.500 0 0 1 15 4.500V5"/>',mon:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M7 8h7M7 12h4"/>',swap:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9.500A3.500 3.500 0 0 1 6.500 6H21"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1.500A3.500 3.500 0 0 1 17.500 18H3"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3.500 3.500 3.500 16.500 0 20M12 2c-3.500 3.500-3.500 16.500 0 20"/>',shield:'<path d="M12 22c5-2 8-5.500 8-10V5l-8-3-8 3v7c0 4.500 3 8 8 10z"/>',users:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.200a4 4 0 0 1 0 7.600M22 21v-2a4 4 0 0 0-3-3.800"/>',home:'<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-8h6v8"/>'};
const svg=(k,w)=>`<svg viewBox="0 0 24 24" ${w?`width="${w}" height="${w}"`:''} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const SVC=[['doc','IEPF Claims','Recover shares and dividends transferred to IEPF.'],['copy','Duplicate Share Certificates','Replace lost, damaged, or missing share certificates.'],['mon','Demat of Physical Shares','Convert paper shares into demat holdings.'],['swap','Share Transfer & Transmission','Complete ownership and legal-heir transfers.'],['globe','NRI Shareholder Assistance','Support for NRIs reclaiming Indian investments.'],['shield','Legal Heir & Probate Support','Navigate succession and inheritance paperwork.'],['users','Hereditary Claims','Claim investments belonging to a deceased family member.'],['home','Unclaimed Deposits & Property','Trace and reclaim forgotten deposits and assets.']];
$('#svc').innerHTML=SVC.map(s=>`<article class="sc rv">${svg(s[0])}<h3>${esc(s[1])}</h3><p>${esc(s[2])}</p></article>`).join('');

/* claim process */
const PROC=[
['Contact','Seamlessly communicate with clients via call or home visit.',['Tell us what you have: a certificate, a folio number or just a company name','Free first consultation on a call, or we visit your home','We explain the likely route and documents upfront']],
['Collect','Gather necessary documents and information with a customer-focused approach.',['Old certificates, dividend warrants, bank and demat details','KYC: PAN, Aadhaar and address proof','For legal heirs: death certificate and succession papers if needed']],
['Check','Thoroughly review and verify all collected information for accuracy.',['Match names, signatures and folio records','Trace mergers, name changes, bonus issues and splits','Confirm whether shares sit with the company or IEPF']],
['Confirm','Validate and confirm the details with all stakeholders.',['Coordinate with the company and its registrar (RTA)','Confirm entitlement and the holding on record','Agree the plan with you and your family']],
['Certify','Officially certify the verified information and documents.',['Affidavits and indemnity bond prepared and notarised','Entitlement letter obtained from the company','Attested copies ready for filing']],
['Contract','Establish formal agreements based on the agreed terms.',['Clear written scope of work','Success-fee terms in writing, with zero upfront service fees','Authorisation for us to act on your behalf']],
['Claim','Submit the certified claim to the relevant company, registrar or IEPF.',['File IEPF-5, transmission or demat requests','Send physical documents to the company','Track progress and answer every query']],
['Capitalize','Recover rightful investments by efficiently transferring them to your account.',['Shares credited to your demat account','Dividends refunded to your bank account','Help to hold, sell or transfer your shares']]];
$('#plist').innerHTML=PROC.map((p,i)=>`<button type="button" class="pstep" data-i="${i}"><b class="n">${i+1}</b><span class="tx"><strong>${p[0]}</strong><small>${esc(p[1])}</small></span><span class="pbar"></span></button>`).join('');
$('#pdots').innerHTML=PROC.map(()=>'<i></i>').join('');
const scn=$$('#pscene .scn');let pi=0,pplay=!still,phover=false,pAt=Date.now(),pSeen=false;
function pGo(i){pi=(i+8)%8;pAt=Date.now();
$$('.pstep').forEach((b,k)=>{b.classList.toggle('on',k===pi);b.classList.toggle('done',k<pi);b.setAttribute('aria-pressed',k===pi);const bar=b.querySelector('.pbar');bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''});
$$('#pdots i').forEach((d,k)=>d.className=k===pi?'on':k<pi?'done':'');
scn.forEach((s,k)=>{s.hidden=k!==pi;s.classList.toggle('scene-in',k===pi)});
$('#pcount').textContent=`Step ${pi+1} of 8`;$('#ptitle').innerHTML=`<em>${pi+1}.</em> ${PROC[pi][0]}`;$('#pshort').textContent=PROC[pi][1];
$('#pdet').innerHTML=PROC[pi][2].map(d=>`<li><span>${esc(d)}</span></li>`).join('');pBar()}
function pBar(){const run=pplay&&!phover&&pSeen;$$('.pbar').forEach(b=>b.classList.toggle('paused',!run))}
$('#plist').addEventListener('click',e=>{const b=e.target.closest('.pstep');if(b)pGo(+b.dataset.i)});
$('#pprev').onclick=()=>pGo(pi-1);$('#pnext').onclick=()=>pGo(pi+1);
$('#pplay').onclick=()=>{pplay=!pplay;pAt=Date.now();$('#pplay').textContent=pplay?'Pause':'Play';pBar()};
if(still)$('#pplay').textContent='Play';
$('#proc').addEventListener('pointerenter',()=>{phover=true;pBar()});$('#proc').addEventListener('pointerleave',()=>{phover=false;pAt=Date.now()-500;pBar()});
new IntersectionObserver(es=>{pSeen=es[0].isIntersecting;if(pSeen)pAt=Date.now();pBar()},{threshold:.25}).observe($('#proc'));
setInterval(()=>{if(!pplay||phover||!pSeen){pAt=Math.max(pAt,Date.now()-500);return}if(Date.now()-pAt>=5500)pGo(pi+1)},250);
pGo(0);

/* MyClaim experience */
const EXP=[
['Digital ecosystem','Keep asset discovery, documents, and claim progress together in one connected workspace.',[['Physical shares recovery','Convert lost share certificates to demat','Active'],['Unclaimed dividends','Claim dividends older than 7 years','Pending'],['IEPF claim','Recover shares transferred to IEPF','In Progress']],'Claim Progress','Documents verified'],
['Fast-track onboarding','Get started with a guided intake and a clear checklist of the information your case needs.',[['Basic details','Name, PAN and contact information','Done'],['Holder information','Original shareholder and folio details','Active'],['Document checklist','Know exactly what to upload next','Pending']],'Onboarding','Profile 2 of 3 complete'],
['Assets discovery','Organize searches for shares, dividends, deposits, and other potentially unclaimed assets.',[['Shares and folios','Search folios across listed companies','Found'],['Unpaid dividends','Dividends unpaid for 7+ years','Pending'],['Deposits and other assets','Matured deposits and more','Searching']],'Asset Search','3 records found'],
['Unclaimed wealth recovery','Understand the steps, records, and follow-ups involved in pursuing an eligible recovery claim.',[['Case review','Eligibility and records checked','Done'],['Application preparation','Forms and IEPF-5 filing support','Active'],['Institution follow-up','Company and RTA follow-ups','Pending']],'Claim Progress','Application filed'],
['Digital family tree','Organize family relationships and supporting records for claims involving legal heirs.',[['Original holder details','Details of the original shareholder','Done'],['Family relationships','Map legal heirs and nominees','Active'],['Supporting documents','Succession and heirship proofs','Pending']],'Family Tree','Legal heirs mapped'],
['Customer support & legal services','Get coordinated customer support and guidance on legal paperwork relevant to your case.',[['Case coordination','One dedicated point of contact','Active'],['Legal documents','Affidavits, indemnities and more','In Progress'],['Status updates','Regular follow-up on your case','Pending']],'Expert Support','Case coordinator assigned']];
const EI=['mon','users','home'];
$('#etabs').innerHTML=EXP.map((e,i)=>`<button type="button" data-i="${i}"><strong>${esc(e[0])}</strong><p>${esc(e[1])}</p></button>`).join('');
let ei=0,eHold=0;
function eGo(i){ei=i%EXP.length;const e=EXP[ei];$$('#etabs button').forEach((b,k)=>{b.classList.toggle('on',k===ei);b.setAttribute('aria-pressed',k===ei)});
const rows=e[2].map((r,k)=>`<div class="er" style="animation-delay:${k*.08}s"><i>${svg(EI[k],22)}</i><div><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div><em class="${r[2]==='Pending'?'pd':/Progress|Searching/.test(r[2])?'pg':''}">${r[2]}</em></div>`);
rows.splice(2,0,`<div class="efl"><i></i><div><b>${esc(e[3])}</b><small>${esc(e[4])}</small></div></div>`);$('#erows').innerHTML=rows.join('')}
$('#etabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){eHold=Date.now()+12000;eGo(+b.dataset.i)}});
eGo(0);if(!still)setInterval(()=>{if(Date.now()>eHold)eGo(ei+1)},5000);

/* collaborate */
const CI={c1:'globe',c2:'bld',c3:'card',c4:'uplus'};I.bld='<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>';I.card='<rect x="2" y="5" width="20" height="14" rx="2.500"/><path d="M2 10h20"/>';I.uplus='<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M19 8v6M16 11h6"/>';
const COL=[['c1','Cross-Border Desk','Individual & NRI investors','Indian Citizens & Global NRIs','Supporting domestic investors and NRIs across 6+ countries (USA, UK, UAE, Singapore, Australia) with zero-travel POA repatriation.'],['c2','RTA Compliance','Corporate & listed entities','Limited & Private Companies','Working directly with company registrars (RTAs like Link Intime, KFintech, Bigshare) and secretarial desks for share deduplication.'],['c3','Dormant Asset Tech','Banking & financial desks','Banks & Financial Institutions','Tracing inoperative savings accounts, matured fixed deposits, unclaimed insurance proceeds, and dormant mutual fund folios.'],['c4','Partner Program','Channel partner network','CAs, Advocates & Wealth Advisors','Strategic partnerships with Chartered Accountants, High Court advocates, and mutual fund distributors for collaborative client claims.']];
$('#cg').innerHTML=COL.map(c=>`<article class="cc rv"><div class="top"><i class="${c[0]}">${svg(CI[c[0]],34)}</i><span class="bd ${c[0]}">${c[1]}</span></div><small class="k">${esc(c[2])}</small><h3>${esc(c[3])}</h3><p>${esc(c[4])}</p><a href="${c[0]==='c4'?'/become-associate':'#scanner'}"><span>Explore Workflow</span><span>→</span></a></article>`).join('');

/* FAQ */
const FAQ={c:['Showing claimant & recovery FAQs',[
['How long does the claim recovery process take?','Simple unclaimed dividend recoveries typically take 30-60 days. IEPF claims usually take 60-90 days after document submission. Our team keeps you updated at every stage.'],
['What documents are required to start a claim?','Basic documents include your PAN card, Aadhaar card, bank passbook or cancelled cheque, and share certificates or demat account statements. If original certificates are lost, we guide you through FIR and indemnity paperwork.'],
['How much does MyClaim India charge for its services?','We operate on a transparent success-fee model. You pay only when we successfully recover and credit your funds/shares. There are zero upfront service fees.'],
['Can NRIs use your recovery services remotely?','Yes! We serve clients across 6+ countries (USA, UK, UAE, Singapore, Canada, Australia). All procedures, including zero-travel Power of Attorney and embassy attestations, are handled without requiring you to fly to India.'],
['Can you recover shares lying unclaimed for 20-30 years?','Yes. We specialize in historical recovery, including paper certificates of merged or renamed companies (e.g., Brooke Bond, Pond\'s, Lipton into HUL, or legacy Reliance and Tata folios).'],
['What if the original shareholder has passed away?','We manage full transmission and legal succession, assisting with Legal Heir Certificates, Succession Certificates, Letter of Administration, and family NOCs.']]],
p:['Showing partner & commission FAQs',[
['Who can register as a MyClaim Associate or Partner?','Chartered Accountants (CAs), Company Secretaries (CS), High Court and District Advocates, Mutual Fund Distributors (MFDs), and wealth advisory firms are eligible to join our partner ecosystem.'],
['What is the commission and revenue sharing structure?','We offer an attractive success-linked commission model for every successful recovery case referred. Payouts are made promptly via direct bank transfer upon client receipt.'],
['How do I submit and track referred client cases?','Partners receive access to our dedicated Associate Desk where you can register client leads, upload preliminary folios, and track real-time regulatory status.'],
['Do partners need to interact directly with IEPF or RTAs?','No. MyClaim India\'s full-time operational team handles 100% of the back-end filings, registrar follow-ups, and MCA coordination.'],
['Is there a formal agreement or NDA signed?','Yes. Every partner relationship is backed by a formal Channel Partner Agreement with complete confidentiality and non-disclosure clauses protecting client relationships.']]]};
function fDraw(k){const f=FAQ[k];$('#fml').textContent=f[0];$('#fmc').textContent=f[1].length+' Answers';
$('#fl').innerHTML=f[1].map((q,i)=>`<div class="fq${i?'':' on'}"><button type="button" aria-expanded="${!i}"><span>${esc(q[0])}</span><i>+</i></button><div class="a"><div><p>${esc(q[1])}</p></div></div></div>`).join('')}
fDraw('c');
$('#fl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const it=b.parentElement,open=!it.classList.contains('on');$$('.fq').forEach(x=>{x.classList.remove('on');x.firstElementChild.setAttribute('aria-expanded',false)});if(open){it.classList.add('on');b.setAttribute('aria-expanded',true)}});
$$('.fsw button').forEach(b=>b.addEventListener('click',()=>{$$('.fsw button').forEach(x=>x.setAttribute('aria-pressed',x===b));fDraw(b.dataset.f)}));

/* stay in the know: 3 newest blogs (Super Admin → Blogs) and 4 media cards (Super Admin → Media).
   Until there are enough of them, the built-in items fill the remaining places. */
const day=d=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const newest=l=>[...l].sort((a,b)=>b.date.localeCompare(a.date)),mine=C.posts||[];
const hb=[...newest(mine),...newest(DEFAULT_POSTS).filter(d=>!mine.some(p=>p.id===d.id))].slice(0,3);
$('#hbl').innerHTML=hb.map(p=>`<a class="pc rv" href="/resources/${encodeURIComponent(p.id)}">${p.img?`<div class="cov pic"><img src="${esc(p.img)}" alt="" loading="lazy"></div>`:`<div class="cov" style="--c1:${p.c1};--c2:${p.c2}" aria-hidden="true"><span class="mcm-ct">${esc(p.tk)}${p.tk==='IEPF'?'':' · IEPF'}</span>${p.amt?`<span class="mcm-ca">₹${esc(p.amt)}<small>Cr</small></span>`:''}<span class="mcm-cc">${esc(p.co)}</span><span class="mcm-bars"><i></i><i></i><i></i><i></i><i></i></span></div>`}<div class="meta"><b>Blog</b><time datetime="${p.date}">${day(p.date)}</time></div><h3>${esc(p.title)}</h3><p>${esc(p.intro)}</p><span class="go">Read more <span>→</span></span></a>`).join('');
const FILL=[['2024-08-15','IEPFA reaches out to top hundred firms to ease investor claims process'],['2024-08-15','Unpaid dividend claims may top 45,000 in FY24'],['2024-08-15','Reliance Industries shareholders note: RIL to transfer certain shares to IEPF'],['2023-04-12','MCA streamlines IEPFA-related reporting, revamps forms']].map(([date,title])=>({date,title,source:'Regulatory update'}));
/* a card opens our own article if there is one, else the publisher's page in a new tab */
function drawMedia(list){
$('#hml').innerHTML=[...list,...FILL].slice(0,4).map(m=>{const url=/^https?:\/\//i.test(m.url||'')?m.url:'',own=m.hasArticle,tag=own||url?'a':'div';
return `<${tag} class="mi"${own?` href="/media/${encodeURIComponent(m.slug)}"`:url?` href="${esc(url)}" target="_blank" rel="noopener noreferrer"`:''}><div><div class="mcm-tm">${m.date?`<time datetime="${esc(m.date.slice(0,10))}">${day(m.date)}</time>`:''}${m.source?`<span class="t2">${esc(m.source)}</span>`:''}</div><h4>${esc(m.title)}</h4></div>${m.img?`<img src="${esc(m.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}${tag==='a'?`<span class="ar" aria-hidden="true">${own?'→':'↗'}</span>`:''}</${tag}>`}).join('');
$$('#hml img').forEach(i=>i.addEventListener('error',()=>i.remove()))}
drawMedia([]);
if(loadMedia)loadMedia().then(l=>{if(alive&&l.length)drawMedia(l)}).catch(()=>{});

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* hero form: saved as a lead (see LandingPage.jsx submitLead). On failure the visitor sees why and can retry. */
const showErr=(el,msg)=>{el.textContent=msg||'';el.hidden=!msg};
$('#fm .btn.p').insertAdjacentHTML('beforebegin','<p class="ferr" role="alert" hidden></p>');
$('#f').addEventListener('submit',async e=>{e.preventDefault();
const form=e.target,btn=form.querySelector('button[type=submit]'),err=form.querySelector('.ferr'),data=Object.fromEntries(new FormData(form));
if(btn.disabled)return;
const cc=data.country_code.split(' ')[1],label=btn.textContent;btn.disabled=true;btn.textContent='Sending…';showErr(err,'');
try{await submitLead(data)}catch(x){btn.disabled=false;btn.textContent=label;if(alive)showErr(err,submitError(x));return}
btn.disabled=false;btn.textContent=label;if(!alive)return;
$('#okp').textContent=`Thanks, ${data.first_name}. A claim advisor will review your details and call you on ${cc} ${data.mobile}.`;
$('#fm').hidden=true;$('#ok').hidden=false});
$('#again').onclick=()=>{$('#ok').hidden=true;$('#fm').hidden=false};
/* newsletter (footer) */
$('#nl').insertAdjacentHTML('afterend','<p class="nlerr" role="alert" hidden></p>');
$('#nl').addEventListener('submit',async e=>{e.preventDefault();
const f=$('#nl'),btn=f.querySelector('button'),input=f.querySelector('input'),err=$('.nlerr');
if(btn.disabled)return;btn.disabled=true;showErr(err,'');
try{await subscribe(input.value)}catch(x){btn.disabled=false;if(alive)showErr(err,submitError(x));return}
if(!alive)return;f.hidden=true;$('#nlok').hidden=false});

if(DEMO_VIDEO)Object.assign($('#demo'),{href:DEMO_VIDEO,target:'_blank',rel:'noopener noreferrer'});

/* hero: circular orbit around the phone */
(()=>{
const stg=$('.stage'),ph=$('.phone'),cards=$$('.oi'),dots=$$('.dot'),r1=$('#r1'),r2=$('#r2'),r3=$('#r3'),bg=$('.herobg');
let R,half,T=.6,sp=1,tsp=1,last=0,px=0,py=0,tx=0,ty=0,run=true;
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
function size(){const W=stg.clientWidth,H=stg.clientHeight;R=Math.max(150,Math.min(W/2-cards[0].offsetWidth/2+8,H/2-40));half=ph.offsetWidth/2;
[[r1,2],[r2,2.32],[r3,1.62]].forEach(([el,k])=>{el.style.width=el.style.height=R*k+'px'})}
function place(el,ang,r,sMin,sMax){
const x=Math.cos(ang)*r+px*24,y=Math.sin(ang)*r+py*16;
/* fade while passing over the phone so the form stays readable */
const over=cl(1-(Math.abs(x)-el.offsetWidth/2-half+10)/60,0,1);
el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) scale(${(sMin+(sMax-sMin)*(1-over)).toFixed(3)})`;
el.style.opacity=(1-over*.9).toFixed(3);el.style.zIndex=over>.2?1:3}
function frame(t){requestAnimationFrame(frame);if(!run)return;
const dt=Math.min(t-last,50);last=t;sp+=(tsp-sp)*.05;T+=dt*sp*.00016;px+=(tx-px)*.06;py+=(ty-py)*.06;
cards.forEach((c,i)=>place(c,T+i*Math.PI/2,R,.86,1));
dots.forEach((d,i)=>place(d,-T*(1.1+i*.09)+i*1.05,R*(i%2?1.16:.81),.6,1.1));
bg.style.setProperty('--bx',px*-30+'px');bg.style.setProperty('--by',py*-20+'px')}
size();addEventListener('resize',size);if(document.fonts)document.fonts.ready.then(()=>{if(alive)size()});
stg.addEventListener('pointerenter',()=>tsp=.15);stg.addEventListener('pointerleave',()=>tsp=1);
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5});
new IntersectionObserver(es=>run=es[0].isIntersecting).observe(stg);
if(still){frame(0);run=false}else requestAnimationFrame(frame)
})();

  // ---------------- site header ----------------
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
if(location.hash==='#scanner')setTimeout(MCspot,300);
if(cta)new IntersectionObserver(es=>cta.classList.toggle('hide',es[0].isIntersecting),{threshold:.25}).observe(st);
}
})();

  return () => {
    alive = false;
    cleanups.forEach((fn) => fn());
    if (window.MCspot === MCspot) delete window.MCspot;
    root.innerHTML = '';
  };
}
