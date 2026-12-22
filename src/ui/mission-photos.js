import { el } from './dom.js';
import { MISSION_PHOTOS } from '../data/mission-photos.js';
import './mission-photos.css';

export function missionFigure(id, { compact = false } = {}) {
  const photo = MISSION_PHOTOS[id];
  if (!photo) return null;
  return el('figure', { class: 'mission-photo' + (compact ? ' mission-photo--compact' : '') },
    el('a', { class: 'mission-photo__open', href: './' + photo.file, target: '_blank', rel: 'noopener', 'aria-label': 'Open the full picture in a new tab' },
      el('img', { src: './' + photo.file, alt: photo.alt, loading: 'lazy', decoding: 'async' })
    ),
    el('figcaption', {},
      el('span', { class: 'mission-photo__type' }, photo.type),
      el('p', {}, photo.caption),
      el('a', { href: photo.source, target: '_blank', rel: 'noopener noreferrer' }, photo.credit)
    )
  );
}
