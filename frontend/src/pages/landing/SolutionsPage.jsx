import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './solutions/solutionsMarkup.html?raw';
import { initSolutions } from './solutions/initSolutions';
import './solutions/solutions.css';
import { submitWebsiteLead, subscribeNewsletter } from './shared/forms';
import { mountStatusBars } from './shared/phoneStatusBar';
import { mountSceneArt } from './shared/sceneArt';

/*
 * Public "Our Solutions" page, ported 1:1 from the "MCI FINAL ALL" /
 * "MOBILE COMPITABLE WEBSITE" prototype: static markup in
 * solutions/solutionsMarkup.html, scoped styles in solutions/solutions.css
 * and the interactive behaviour in solutions/initSolutions.js.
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
    serviceInterest: 'General Enquiry',
    category: 'General Enquiry',
    message: data.mes,
    source: 'Website · Solutions page',
    formData: data,
  });
}

export default function SolutionsPage({ onOpenLogin }) {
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
    document.title = 'Our Solutions | The MyClaim Experience – Digital Recovery Workspace – MyClaim India';

    const cleanup = initSolutions(rootRef.current, {
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Solutions footer'),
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
  }, [navigate]);

  return <div className="mci-solutions" ref={rootRef} />;
}
