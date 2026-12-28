import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import MediaShell from './media/MediaShell';
import MediaCard from './media/MediaCard';

/* Public "Media coverage" page (/media). Cards are managed in the portal: Super Admin → Media. */
export default function MediaPage({ onOpenLogin }) {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    window.scrollTo(0, 0);
    api.get('/site-content/public/media')
      .then((r) => { if (!off) setItems(r.data.media || []); })
      .catch(() => { if (!off) { setItems([]); setError(true); } });
    return () => { off = true; };
  }, []);

  return (
    <MediaShell title="Media Coverage | MyClaim India in the News" onOpenLogin={onOpenLogin}>
      <div className="wrap">
        <header className="mhead">
          <nav className="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><b>Media</b></nav>
          <h1>Media <em>coverage</em></h1>
          <p>News and articles on MyClaim India, IEPF claims and unclaimed investments.</p>
        </header>
        <div className="mgrid" aria-busy={!items}>
          {!items && <p className="mmsg">Loading…</p>}
          {items && !items.length && (
            <div className="empty mmsg"><b>{error ? 'Media coverage could not be loaded' : 'Coming soon'}</b>{error ? 'Please refresh the page in a minute.' : 'Our media coverage will appear here.'}</div>
          )}
          {(items || []).map((it) => <MediaCard key={it._id} item={it} navigate={navigate} />)}
        </div>
      </div>
    </MediaShell>
  );
}
