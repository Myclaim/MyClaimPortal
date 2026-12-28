import { useState } from 'react';
import { mediaImageUrl } from '../shared/richText';
import './media.css';

/*
 * One media card: picture, headline and a short text. Used on the public Media
 * page and as the live preview in the portal (Super Admin → Media).
 * With our own full article the card opens /media/:slug, otherwise it opens the
 * publisher's page in a new tab.
 */
export default function MediaCard({ item, navigate, forceOriginal = false }) {
  const [broken, setBroken] = useState('');
  const src = mediaImageUrl(item.image);
  const own = !forceOriginal && item.hasArticle;
  const original = /^https?:\/\//i.test(item.url || '') ? item.url : '';
  const day = item.date ? new Date(item.date) : null;
  const body = (
    <>
      <span className="mcard-img">
        {src && broken !== src
          ? <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(src)} />
          : <span className="mcard-ph">{item.source || 'In the media'}</span>}
      </span>
      <span className="mcard-txt">
        <small>{[item.source, day && !Number.isNaN(day.getTime()) && day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(' · ')}</small>
        <b>{item.title || 'Headline'}</b>
        {item.summary && <span className="mcard-sum">{item.summary}</span>}
        {(own || original) && <em>{own ? 'Read full article →' : 'Read article ↗'}</em>}
      </span>
    </>
  );
  if (own) {
    const to = `/media/${item.slug}`;
    return <a className="mcard" href={to} onClick={(e) => { if (navigate && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); navigate(to); } }}>{body}</a>;
  }
  if (original) return <a className="mcard" href={original} target="_blank" rel="noopener noreferrer">{body}</a>;
  return <div className="mcard">{body}</div>;
}
