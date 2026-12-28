import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './nri/nriMarkup.html?raw';
import { initNri } from './nri/initNri';
import './nri/nri.css';
import { submitWebsiteLead, subscribeNewsletter } from './shared/forms';
import { mountSceneArt } from './shared/sceneArt';

/*
 * Public "NRI Search" page, ported 1:1 from the "MCI FINAL ALL" /
 * "MOBILE COMPITABLE WEBSITE" prototype: static markup in nri/nriMarkup.html,
 * scoped styles in nri/nri.css and the interactive behaviour (rotating
 * dotted globe, flag strip, NRI query forms, FAQ, etc.) in nri/initNri.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

// Enquiry form -> Lead Centre, with every field kept.
async function submitQuery(data) {
  await submitWebsiteLead({
    name: data.name,
    email: data.email,
    countryCode: data.prefix,
    mobile: data.contact,
    city: data.city,
    serviceInterest: 'NRI Shareholder Assistance',
    category: 'NRI Assistance',
    message: data.mes,
    source: 'Website · NRI page',
    formData: data,
  });
}

export default function NriPage({ onOpenLogin }) {
  const rootRef = useRef(null);
  const navigate = useNavigate();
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
    document.title = 'NRI Search | Reclaim Indian Shares & Dividends From Abroad – MyClaim India';

    const cleanup = initNri(rootRef.current, {
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · NRI footer'),
    });
    const stopSceneArt = mountSceneArt(rootRef.current);
    return () => {
      stopSceneArt();
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate]);

  return <div className="mci-nri" ref={rootRef} />;
}
