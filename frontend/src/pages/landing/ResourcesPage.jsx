import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './resources/resourcesMarkup.html?raw';
import { initResources } from './resources/initResources';
import './resources/resources.css';
import { subscribeNewsletter } from './shared/forms';
import { useSiteContent } from './shared/siteContent';

/*
 * Public "Resources" page (blogs + regulatory news), ported 1:1 from the
 * "MCI FINAL ALL" / "MOBILE COMPITABLE WEBSITE" prototype: static markup in
 * resources/resourcesMarkup.html, scoped styles in resources/resources.css
 * and the behaviour (search, blog/news filter) in resources/initResources.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

// The form on this page is a newsletter sign-up ("Get new guides in your inbox").
async function submitQuery(data) {
  await subscribeNewsletter(data.email, 'Website · Resources page');
}

export default function ResourcesPage({ onOpenLogin }) {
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
    document.title = 'Resources | Blogs & News on IEPF and Unclaimed Shares – MyClaim India';

    const cleanup = initResources(rootRef.current, {
      content,
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Resources footer'),
    });
    return () => {
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate, content]);

  return <div className="mci-resources" ref={rootRef} />;
}
