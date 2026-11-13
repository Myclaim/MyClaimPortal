import { useEffect, useState } from 'react';

const processFeatures = [
  {
    title: 'Digital ecosystem',
    desc: 'Keep asset discovery, documents, and claim progress together in one connected workspace.',
    cards: [
      { title: 'Physical shares recovery', desc: 'Convert lost share certificates to demat', status: 'Active' },
      { title: 'Unclaimed dividends', desc: 'Claim dividends older than 7 years', status: 'Pending' },
      { title: 'IEPF claim', desc: 'Recover shares transferred to IEPF', status: 'In Progress' },
    ],
    progress: { title: 'Claim Progress', sub: 'Documents verified' },
  },
  {
    title: 'Fast-track onboarding',
    desc: 'Get started with a guided intake and a clear checklist of the information your case needs.',
    cards: [
      { title: 'Basic details', desc: 'Name, PAN and contact information', status: 'Done' },
      { title: 'Holder information', desc: 'Original shareholder and folio details', status: 'Active' },
      { title: 'Document checklist', desc: 'Know exactly what to upload next', status: 'Pending' },
    ],
    progress: { title: 'Onboarding', sub: 'Profile 2 of 3 complete' },
  },
  {
    title: 'Assets discovery',
    desc: 'Organize searches for shares, dividends, deposits, and other potentially unclaimed assets.',
    cards: [
      { title: 'Shares and folios', desc: 'Search folios across listed companies', status: 'Found' },
      { title: 'Unpaid dividends', desc: 'Dividends unpaid for 7+ years', status: 'Pending' },
      { title: 'Deposits and other assets', desc: 'Matured deposits and more', status: 'Searching' },
    ],
    progress: { title: 'Asset Search', sub: '3 records found' },
  },
  {
    title: 'Unclaimed wealth recovery',
    desc: 'Understand the steps, records, and follow-ups involved in pursuing an eligible recovery claim.',
    cards: [
      { title: 'Case review', desc: 'Eligibility and records checked', status: 'Done' },
      { title: 'Application preparation', desc: 'Forms and IEPF-5 filing support', status: 'Active' },
      { title: 'Institution follow-up', desc: 'Company and RTA follow-ups', status: 'Pending' },
    ],
    progress: { title: 'Claim Progress', sub: 'Application filed' },
  },
  {
    title: 'Digital family tree',
    desc: 'Organize family relationships and supporting records for claims involving legal heirs.',
    cards: [
      { title: 'Original holder details', desc: 'Details of the original shareholder', status: 'Done' },
      { title: 'Family relationships', desc: 'Map legal heirs and nominees', status: 'Active' },
      { title: 'Supporting documents', desc: 'Succession and heirship proofs', status: 'Pending' },
    ],
    progress: { title: 'Family Tree', sub: 'Legal heirs mapped' },
  },
  {
    title: 'Customer support & legal services',
    desc: 'Get coordinated customer support and guidance on legal paperwork relevant to your case.',
    cards: [
      { title: 'Case coordination', desc: 'One dedicated point of contact', status: 'Active' },
      { title: 'Legal documents', desc: 'Affidavits, indemnities and more', status: 'In Progress' },
      { title: 'Status updates', desc: 'Regular follow-up on your case', status: 'Pending' },
    ],
    progress: { title: 'Expert Support', sub: 'Case coordinator assigned' },
  },
];

const statusStyles = {
  Active: 'bg-emerald-50 text-emerald-600',
  'In Progress': 'bg-emerald-50 text-emerald-600',
  Done: 'bg-emerald-50 text-emerald-600',
  Found: 'bg-emerald-50 text-emerald-600',
  Pending: 'bg-violet-50 text-violet-600',
  Searching: 'bg-blue-50 text-blue-600',
};

const cardIcons = [
  {
    wrap: 'bg-emerald-50 text-emerald-500',
    svg: <><path d="M3 20h18" /><path d="M6 16v-3M10 16v-5M14 16v-4M18 16V8" /><path d="m4 11 5-4 4 3 7-6" /><path d="M16 4h4v4" /></>,
  },
  {
    wrap: 'bg-violet-50 text-violet-500',
    svg: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12" /><path d="M12 8S10.5 4 8.5 4 6 6.5 8 8M12 8s1.5-4 3.5-4S18 6.5 16 8" /></>,
  },
  {
    wrap: 'bg-blue-50 text-blue-500',
    svg: <><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 21h18" /></>,
  },
];

const PhoneClaimCard = ({ card, index }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cardIcons[index].wrap}`}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{cardIcons[index].svg}</svg>
    </span>
    <div className="min-w-0 flex-1">
      <div className="text-[13px] font-semibold leading-snug text-slate-900">{card.title}</div>
      <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{card.desc}</div>
    </div>
    <div className="flex shrink-0 items-center gap-1 self-center">
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyles[card.status]}`}>{card.status}</span>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
    </div>
  </div>
);

const navItems = [
  { label: 'Home', svg: <path d="M4 11 12 4l8 7v9h-5v-5h-6v5H4z" /> },
  { label: 'Track', svg: <><circle cx="12" cy="12" r="8" /><path d="m8 13 3-3 2 2 3-3" /></> },
  { label: 'Support', svg: <><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10h6" /></> },
  { label: 'Profile', svg: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></> },
];

const collabPartners = [
  {
    category: 'Individual & NRI Investors',
    title: 'Indian Citizens & Global NRIs',
    desc: 'Supporting domestic investors and NRIs across 6+ countries (USA, UK, UAE, Singapore, Australia) with zero-travel POA repatriation.',
    badge: 'Cross-Border Desk',
    icon: (
      <svg className="w-8 h-8 text-[#2FBF71]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    highlight: 'bg-emerald-50 text-[#2FBF71] border-emerald-200'
  },
  {
    category: 'Corporate & Listed Entities',
    title: 'Limited & Private Companies',
    desc: 'Working directly with company registrars (RTAs like Link Intime, KFintech, Bigshare) and secretarial desks for share deduplication.',
    badge: 'RTA Compliance',
    icon: (
      <svg className="w-8 h-8 text-[#C9A227]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18" />
        <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
        <path d="M9 9h1" />
        <path d="M9 13h1" />
        <path d="M9 17h1" />
        <path d="M14 9h1" />
        <path d="M14 13h1" />
        <path d="M14 17h1" />
      </svg>
    ),
    highlight: 'bg-amber-50 text-[#C9A227] border-amber-200'
  },
  {
    category: 'Banking & Financial Desks',
    title: 'Banks & Financial Institutions',
    desc: 'Tracing inoperative savings accounts, matured fixed deposits, unclaimed insurance proceeds, and dormant mutual fund folios.',
    badge: 'Dormant Asset Tech',
    icon: (
      <svg className="w-8 h-8 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
    highlight: 'bg-blue-50 text-blue-600 border-blue-200'
  },
  {
    category: 'Channel Partner Network',
    title: 'CAs, Advocates & Wealth Advisors',
    desc: 'Strategic partnerships with Chartered Accountants, High Court advocates, and mutual fund distributors for collaborative client claims.',
    badge: 'Partner Program',
    icon: (
      <svg className="w-8 h-8 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <line x1="20" y1="8" x2="20" y2="14" />
        <line x1="23" y1="11" x2="17" y2="11" />
      </svg>
    ),
    highlight: 'bg-purple-50 text-purple-600 border-purple-200'
  },
];

export default function Process() {
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const activeFeature = processFeatures[activeFeatureIndex];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveFeatureIndex((current) => (current + 1) % processFeatures.length);
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeFeatureIndex]);

  return (
    <>
      {/* 3) Our Claim Process (matching notebook section 3) */}
      <section id="process-section" className="overflow-hidden bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-screen-2xl px-6 sm:px-8 lg:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-emerald-700">
                <span className="h-2 w-2 rounded-sm bg-emerald-500" /> The MyClaim experience
              </span>
              <h2 className="mt-5 max-w-3xl font-serif text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                A clearer journey to recover your family’s wealth
              </h2>

              <div role="tablist" aria-label="Claim process features" className="mt-10 border-l-[3px] border-slate-200 sm:mt-14">
                {processFeatures.map((feature, index) => {
                  const isActive = index === activeFeatureIndex;
                  return (
                    <button key={feature.title} type="button" role="tab" aria-selected={isActive} onClick={() => setActiveFeatureIndex(index)}
                      className={`-ml-[3px] block w-full border-l-[3px] px-5 py-4 text-left transition-all duration-300 sm:px-6 sm:py-5 ${isActive ? 'border-[#2FBF71] text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-700'}`}>
                      <span className={`block text-xl font-semibold sm:text-2xl ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>{feature.title}</span>
                      {isActive && <span key={activeFeatureIndex} className="feature-panel-enter mt-2 block max-w-xl text-base leading-relaxed text-slate-600">{feature.desc}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl py-6 sm:py-10">
              {/* Soft green background blobs */}
              <div className="pointer-events-none absolute right-0 top-4 h-[78%] w-[82%] rounded-full bg-emerald-50" />
              <div className="pointer-events-none absolute bottom-6 left-0 h-56 w-56 rounded-full bg-emerald-50" />

              <div className="relative mx-auto w-[300px] sm:w-[330px]">
                {/* Phone frame */}
                <div className="rounded-[48px] border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 p-2 shadow-[0_30px_70px_rgba(15,23,42,0.14)]">
                  <div className="overflow-hidden rounded-[40px] border border-slate-200/80 bg-white">
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-7 pb-2 pt-4 text-slate-900">
                      <span className="text-[13px] font-semibold">9:41</span>
                      <span className="flex items-center gap-1.5">
                        <svg viewBox="0 0 18 12" className="h-3 w-4" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="0.5" /><rect x="5" y="5.5" width="3" height="6.5" rx="0.5" /><rect x="10" y="3" width="3" height="9" rx="0.5" /><rect x="15" y="0" width="3" height="12" rx="0.5" /></svg>
                        <svg viewBox="0 0 16 12" className="h-3 w-4" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.3-1.4A10.5 10.5 0 0 0 8 .5 10.5 10.5 0 0 0 .7 3.5L2 4.9a8.5 8.5 0 0 1 6-2.4Zm0 4c1.2 0 2.3.5 3.2 1.3l1.4-1.4A6.5 6.5 0 0 0 8 4.5a6.5 6.5 0 0 0-4.6 1.9l1.4 1.4A4.5 4.5 0 0 1 8 6.5Zm0 3L6.4 11 8 12.5 9.6 11Z" /></svg>
                        <span className="relative flex h-3 w-6 items-center rounded-[4px] border border-slate-900 p-[1.5px]"><span className="h-full w-full rounded-[2px] bg-slate-900" /></span>
                      </span>
                    </div>

                    <div key={activeFeatureIndex} className="feature-panel-enter px-4 pb-3">
                      {/* App header */}
                      <div className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>
                          </span>
                          <div>
                            <div className="text-sm font-bold text-slate-900">MyClaim India</div>
                            <div className="text-xs text-slate-500">Your recovery workspace</div>
                          </div>
                        </div>
                        <span className="h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                      </div>

                      <div className="mt-3 text-xl font-bold tracking-tight text-slate-900">Explore Your Claims</div>

                      {/* Tabs */}
                      <div className="mt-3 grid grid-cols-3 rounded-xl bg-slate-50 text-center text-xs">
                        {['Shares', 'Dividends', 'IEPF'].map((tab, index) => (
                          <span key={tab} className={`py-2.5 ${index === 0 ? 'rounded-l-xl border-b-2 border-emerald-500 bg-white font-semibold text-slate-900' : 'text-slate-500'}`}>{tab}</span>
                        ))}
                      </div>

                      {/* Claim cards (gap left for the floating progress card) */}
                      <div className="mt-3 space-y-2">
                        <PhoneClaimCard card={activeFeature.cards[0]} index={0} />
                        <PhoneClaimCard card={activeFeature.cards[1]} index={1} />
                        <div className="h-[76px]" aria-hidden="true" />
                        <PhoneClaimCard card={activeFeature.cards[2]} index={2} />
                      </div>
                    </div>

                    {/* Bottom nav */}
                    <div className="grid grid-cols-4 border-t border-slate-100 px-2 pb-3 pt-2">
                      {navItems.map((item, index) => (
                        <span key={item.label} className={`mx-auto flex w-14 flex-col items-center gap-1 pb-1.5 text-[10px] ${index === 0 ? 'border-b-2 border-emerald-500 font-semibold text-emerald-600' : 'text-slate-500'}`}>
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill={index === 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{item.svg}</svg>
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating progress card, wider than the phone */}
                <div key={`progress-${activeFeatureIndex}`} className="feature-panel-enter absolute -left-5 -right-5 top-[60%] flex items-center gap-4 rounded-3xl border border-slate-100 bg-white px-4 py-4 shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:-left-12 sm:-right-12 sm:px-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-medium text-slate-900">{activeFeature.progress.title}</div>
                    <div className="text-sm text-slate-500">{activeFeature.progress.sub}</div>
                  </div>
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <style>{`@keyframes featurePanelEnter { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } } .feature-panel-enter { animation: featurePanelEnter 420ms ease-out both; } @media (prefers-reduced-motion: reduce) { .feature-panel-enter { animation: none; } }`}</style>

      {/* 4) Who We Collaborate With (matching notebook section 4: "icons change") */}
      <section id="collaborate" className="py-24 bg-white">
        <div className="max-w-screen-2xl mx-auto px-6 sm:px-8 lg:px-12">
          
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-[#C9A227] text-xs font-bold uppercase tracking-wider mb-4 border border-amber-300/60">
              ✦ Ecosystem Collaborations
            </span>
            <h2 className="font-serif text-4xl lg:text-5xl font-bold text-[#1C1C1C] mb-4">
              Who We <span className="text-[#2FBF71]">Collaborate</span> With?
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-[#2FBF71] to-[#C9A227] rounded-full mx-auto mb-4"/>
            <p className="text-slate-600 max-w-2xl mx-auto text-base sm:text-lg">
              Our experienced team collaborates seamlessly with individual families, NRI communities, listed corporates, banks, and legal advisors across the country.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {collabPartners.map((p) => (
              <div 
                key={p.title} 
                className="group relative flex flex-col justify-between p-7 rounded-3xl bg-[#F8F9FB] border border-slate-200/90 hover:border-[#2FBF71]/60 hover:bg-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="p-3.5 rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                      {p.icon}
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${p.highlight} group-hover:shadow-sm transition-shadow`}>
                      {p.badge}
                    </span>
                  </div>

                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {p.category}
                  </div>
                  <h3 className="text-[#1C1C1C] font-bold text-lg mb-2.5 group-hover:text-[#2FBF71] transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-[#2FBF71]">
                  <span>Explore Workflow</span>
                  <span className="group-hover:translate-x-2 transition-transform duration-300">→</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  );
}
