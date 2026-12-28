import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './home/homeMarkup.html?raw';
import certificateImg from '../../assets/landing-home/share-certificate.webp';
import { initHome } from './home/initHome';
import './home/home.css';
import './home/insights.css';
import api from '../../services/api';
import { mediaImageUrl } from './shared/richText';
import { useSiteContent } from './shared/siteContent';
import { submitWebsiteLead, subscribeNewsletter } from './shared/forms';
import { mountStatusBars } from './shared/phoneStatusBar';
import { mountSceneArt } from './shared/sceneArt';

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

// Hero "Track your unclaimed shares" form -> Lead Centre, with every field kept.
async function submitLead(data) {
  await submitWebsiteLead({
    firstName: data.first_name,
    lastName: data.last_name,
    email: data.email,
    countryCode: data.country_code,
    mobile: data.mobile,
    company: data.company,
    serviceInterest: CATEGORY_TO_SERVICE[data.category] || data.category || 'IEPF Claim & Verification',
    category: data.category,
    source: 'Website · Home hero form',
    formData: data,
  });
}

// "In the media" list, managed in Super Admin → Media (same order as the Media page).
async function loadMedia() {
  const r = await api.get('/site-content/public/media');
  return (r.data.media || []).map((m) => ({ ...m, img: mediaImageUrl(m.image) }));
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
      loadMedia,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Home footer'),
    });
    // live time, signal, Wi-Fi and battery on the phone mockups
    const stopStatusBars = mountStatusBars(rootRef.current);
    const stopSceneArt = mountSceneArt(rootRef.current);
    return () => {
      stopSceneArt();
      stopStatusBars();
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate, content]);

  return <div className="mci-home" ref={rootRef} />;
}
