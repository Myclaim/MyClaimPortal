import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import MediaShell from './media/MediaShell';
import { cleanRichHtml, mediaImageUrl } from './shared/richText';
import './shared/richText.css';

/* Full article for one media card (/media/:slug), written in the portal: Super Admin → Media. */
export default function MediaArticlePage({ onOpenLogin }) {
  const { slug } = useParams();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let off = false;
    window.scrollTo(0, 0);
    setState({ status: 'loading' });
    api.get(`/site-content/public/media/${encodeURIComponent(slug)}`)
      .then((r) => { if (!off) setState({ status: 'ok', item: r.data.item }); })
      .catch((e) => { if (!off) setState({ status: e.response?.status === 404 ? 'missing' : 'error' }); });
    return () => { off = true; };
  }, [slug]);

  const { status, item } = state;
  const html = useMemo(() => ({ __html: item ? cleanRichHtml(item.body) : '' }), [item]);
  const original = item && /^https?:\/\//i.test(item.url || '') ? item.url : '';

  return (
    <MediaShell title={item ? `${item.title} | MyClaim India` : 'Media Coverage | MyClaim India'} onOpenLogin={onOpenLogin}>
      <article className="mart">
        <nav className="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/media">Media</a></nav>
        {status === 'loading' && <p>Loading…</p>}
        {(status === 'missing' || status === 'error') && (
          <div className="empty"><b>{status === 'missing' ? 'This article is no longer available' : 'This article could not be loaded'}</b><a href="/media" className="btn" style={{ marginTop: 16 }}>See all media coverage</a></div>
        )}
        {item && (
          <>
            <h1>{item.title}</h1>
            <p className="mmeta">{[item.source, new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · ')}</p>
            {item.image && <img className="mcover" src={mediaImageUrl(item.image)} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            {item.body ? <div className="mci-rich" dangerouslySetInnerHTML={html} /> : <p>{item.summary}</p>}
            <div className="mfoot">
              {original && <a className="btn p" href={original} target="_blank" rel="noopener noreferrer">Read the original{item.source ? ` on ${item.source}` : ''} ↗</a>}
              <a className="btn" href="/media">All media coverage</a>
            </div>
          </>
        )}
      </article>
    </MediaShell>
  );
}
