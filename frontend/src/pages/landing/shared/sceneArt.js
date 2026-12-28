/*
 * Illustrations used across the public pages (process steps, page heroes, form art).
 *
 * The markup only names the picture: <video class="scene mc-art" data-art="check">
 * (or <img ...> for the heroes supplied as GIFs). mountSceneArt() connects the files:
 *  - a still poster shows straight away;
 *  - the clip downloads and plays only while it is on screen, and in the step players
 *    only for the step being shown;
 *  - visitors who ask for reduced motion, and browsers that block autoplay, keep the still.
 */
import './sceneArt.css';

const files = import.meta.glob('../../../assets/landing-scenes/*', { eager: true, query: '?url', import: 'default' });
const file = (name) => files[`../../../assets/landing-scenes/${name}`];

export function mountSceneArt(root) {
  if (!root) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.querySelectorAll('img[data-art]').forEach((img) => {
    const { art } = img.dataset;
    img.src = file(still ? `${art}-poster.webp` : `${art}.gif`);
  });

  const videos = [...root.querySelectorAll('video[data-art]')];
  videos.forEach((v) => {
    v.muted = true; // autoplay is only allowed for muted video
    v.poster = file(`${v.dataset.art}-poster.webp`);
  });
  if (still || !videos.length || !('IntersectionObserver' in window)) return () => {};

  const onScreen = new Set();
  const update = (v) => {
    // Our Process stacks all 8 steps on top of each other; only `.on` is visible
    const step = v.closest('.sscenes .scn');
    if (onScreen.has(v) && (!step || step.classList.contains('on'))) {
      if (!v.src) v.src = file(`${v.dataset.art}.mp4`);
      if (v.paused) v.play().catch(() => { /* autoplay blocked: the poster stays */ });
    } else if (!v.paused) {
      v.pause();
    }
  };

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) onScreen.add(e.target); else onScreen.delete(e.target);
    update(e.target);
  }), { rootMargin: '120px 0px' });
  videos.forEach((v) => io.observe(v));

  const mo = new MutationObserver(() => videos.forEach(update));
  root.querySelectorAll('.sscenes .scn').forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));

  return () => {
    io.disconnect();
    mo.disconnect();
    videos.forEach((v) => v.pause());
  };
}
