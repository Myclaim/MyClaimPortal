import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import markup from './reviews/reviewsMarkup.html?raw';
import { initReviews } from './reviews/initReviews';
import './reviews/reviews.css';
import { subscribeNewsletter } from './shared/forms';
import { useSiteContent } from './shared/siteContent';

/*
 * Public "Reviews" page (client & partner stories), ported 1:1 from the
 * "MCI FINAL ALL" / "MOBILE COMPITABLE WEBSITE" prototype: static markup in
 * reviews/reviewsMarkup.html, scoped styles in reviews/reviews.css and the
 * behaviour (review carousel, filters, counters) in reviews/initReviews.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

// The form on this page is a newsletter sign-up ("Get new guides in your inbox").
async function submitQuery(data) {
  await subscribeNewsletter(data.email, 'Website · Reviews page');
}

export default function ReviewsPage({ onOpenLogin }) {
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
    document.title = 'Reviews | Client & Partner Stories – MyClaim India';

    const cleanup = initReviews(rootRef.current, {
      content,
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Reviews footer'),
    });
    return () => {
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate, content]);

  return <div className="mci-reviews" ref={rootRef} />;
}
