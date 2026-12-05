import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import markup from './home/homeMarkup.html?raw';
import certificateImg from '../../assets/landing-home/share-certificate.webp';
import { initHome } from './home/initHome';
import './home/home.css';
import { useSiteContent } from './shared/siteContent';
import { mountStatusBars } from './shared/phoneStatusBar';

/*
 * Public home page. The design is ported 1:1 from the
 * "MOBILE COMPITABLE WEBSITE" prototype: static markup lives in
 * home/homeMarkup.html, scoped styles in home/home.css and the
 * interactive behaviour (orbit hero, process player, FAQ, etc.) in
 * home/initHome.js.
 */
const HTML = markup.replace('__CERT_IMG__', certificateImg);
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

const CATEGORY_TO_SERVICE = {
  'IEPF claim and recovery': 'IEPF Claim & Verification',
  'Physical shares demat': 'Demat of Physical Shares',
  'Transmission / legal heir': 'Share Transfer & Transmission',
  'Unclaimed dividends search': 'Unclaimed Dividends',
};

async function submitLead(data) {
  const countryCode = (data.country_code || 'IN +91').split(' ')[1] || '+91';
  await api.post('/leads/public', {
    firstName: data.first_name,
    lastName: data.last_name,
    email: data.email,
    countryCode,
    mobile: data.mobile,
    phone: `${countryCode} ${data.mobile}`.trim(),
    serviceInterest: CATEGORY_TO_SERVICE[data.category] || data.category || 'IEPF Claim & Verification',
    notes: `Captured from Landing Page hero form: ${data.first_name} ${data.last_name}${data.email ? ` (${data.email})` : ''}${data.company ? ` | Company: ${data.company}` : ''} | Category: ${data.category}`,
  });
}

export default function LandingPage({ onOpenLogin }) {
  const rootRef = useRef(null);
  const navigate = useNavigate();
  // reviews / blogs / news edited in the portal (Super Admin → Website Content)
  const content = useSiteContent();
  const loginRef = useRef(onOpenLogin);
  loginRef.current = onOpenLogin;

  useEffect(() => {
    if (!document.getElementById(FONTS_ID)) {
      const link = document.createElement('link');
      link.id = FONTS_ID;
      link.rel = 'stylesheet';
      link.href = FONTS_HREF;
      document.head.appendChild(link);
    }
    const prevTitle = document.title;
    document.title = 'MyClaim India | My Wealth My Claim – IEPF Claims, Unclaimed Dividends & Lost Share Recovery';

    const cleanup = initHome(rootRef.current, {
      content,
      html: HTML,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitLead,
    });
    // live time, signal, Wi-Fi and battery on the phone mockups
    const stopStatusBars = mountStatusBars(rootRef.current);
    return () => {
      stopStatusBars();
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate, content]);

  return <div className="mci-home" ref={rootRef} />;
}
