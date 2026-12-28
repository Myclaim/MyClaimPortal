import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import markup from './associate/associateMarkup.html?raw';
import { initAssociate } from './associate/initAssociate';
import './associate/associate.css';
import { subscribeNewsletter } from './shared/forms';
import { useSiteContent } from './shared/siteContent';
import { mountStatusBars } from './shared/phoneStatusBar';
import { mountSceneArt } from './shared/sceneArt';

/*
 * Public "Become an Associate" (partner program) page, ported 1:1 from the
 * "MCI FINAL ALL" / "MOBILE COMPITABLE WEBSITE" prototype: static markup in
 * associate/associateMarkup.html, scoped styles in associate/associate.css
 * and the behaviour (countdowns, scroll-driven phone screens, partner
 * stories, FAQ, application form) in associate/initAssociate.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

// Partner application (name, email, contact, city, profession, mes) goes to the
// same endpoint the previous Become Associate page used.
async function submitQuery(data) {
  const res = await api.post('/partner-requests', {
    name: data.name,
    fullName: data.name,
    email: data.email,
    countryCode: '+91',
    contact: data.contact,
    phone: data.contact,
    city: data.city,
    profession: data.profession || 'Associate Partner',
    referredBy: 'Website · Become Associate form',
    about: `Associate application from website. Profession: ${data.profession || 'N/A'}, City: ${data.city || 'N/A'}${data.mes ? `, Note: ${data.mes}` : ''}`,
  });
  if (!res.data || res.data.success === false) throw new Error((res.data && res.data.message) || 'Could not save');
}

export default function BecomeAssociatePage({ onOpenLogin }) {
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
    document.title = 'Become an Associate | MyClaim India Partner Program';

    const cleanup = initAssociate(rootRef.current, {
      content,
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Become Associate footer'),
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

  return <div className="mci-associate" ref={rootRef} />;
}
