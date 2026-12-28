import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import markup from './article/articleMarkup.html?raw';
import { initArticle } from './article/initArticle';
import './article/article.css';
import { subscribeNewsletter } from './shared/forms';
import { useSiteContent } from './shared/siteContent';
import { cleanRichHtml } from './shared/richText';
import './shared/richText.css';
import api from '../../services/api';

/*
 * Blog article page (/resources/:post), ported 1:1 from the prototype's
 * article page: markup in article/articleMarkup.html, scoped styles in
 * article/article.css and behaviour (post lookup, contents list, share
 * links, related posts) in article/initArticle.js.
 */
const FONTS_ID = 'mci-home-fonts';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

// The form on this page is a newsletter sign-up ("Get new guides in your inbox").
async function submitQuery(data) {
  await subscribeNewsletter(data.email, 'Website · Blog article');
}

// Full text of a blog written in the portal's text box (Super Admin → Blogs).
async function loadBody(slug) {
  const r = await api.get(`/site-content/public/posts/${encodeURIComponent(slug)}`);
  return cleanRichHtml(r.data.body);
}

export default function ArticlePage({ onOpenLogin }) {
  const rootRef = useRef(null);
  const navigate = useNavigate();
  // reviews / blogs / news edited in the portal (Super Admin → Website Content)
  const content = useSiteContent();
  const { post } = useParams();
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
    document.title = 'Unclaimed Shares in IEPF: How to Claim Them | MyClaim India';

    const cleanup = initArticle(rootRef.current, {
      content,
      html: markup,
      navigate,
      onOpenLogin: () => loginRef.current && loginRef.current(),
      submitQuery,
      subscribe: (email) => subscribeNewsletter(email, 'Website · Blog article footer'),
      param: post,
      loadBody,
    });
    return () => {
      cleanup();
      document.title = prevTitle;
    };
  }, [navigate, post, content]);

  return <div className="mci-article" ref={rootRef} />;
}
