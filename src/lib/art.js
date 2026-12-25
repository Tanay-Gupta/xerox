/**
 * The cat, the logo and the icons, as HTML strings.
 *
 * They are strings (not JSX) because the studio renders plain HTML through its own engine,
 * and the cat has to be the same one everywhere. In React, render them with <Art svg={...} />.
 */

/**
 * The cat printer on its own, as stacked renders: body, eyes, and a smile for when it's happy.
 * The eyes are a separate layer so they can blink and follow the cursor (see <LookAround />).
 * Put `is-happy` on any parent to make it smile.
 */
export const catHtml = ({ eager = false } = {}) => {
  const img = (name, cls = '') =>
    `<img src="/cat/${name}.webp" class="${cls}" width="1000" height="886" alt="" decoding="async"${eager ? '' : ' loading="lazy"'} draggable="false" />`;
  return `<span class="cat">${img('body')}<span class="cat-gaze" data-look="5">${img('eyes', 'cat-eyes')}</span>${img('happy', 'cat-happy')}</span>`;
};

export const LOGO_SVG = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
  <path d="M9.5 33 12 13.5c.5-3.9 4.2-5.3 7.2-2.7l7.6 6.5c3.4-.5 7-.5 10.4 0l7.6-6.5c3-2.6 6.7-1.2 7.2 2.7L54.5 33c2.2 14.5-6.8 23-22.5 23S7.3 47.5 9.5 33Z" fill="#1d1b1a"/>
  <ellipse cx="22.5" cy="35" rx="3.9" ry="4.8" fill="#fff"/><ellipse cx="41.5" cy="35" rx="3.9" ry="4.8" fill="#fff"/>
  <path d="M27.2 43.2c.7 3.3 4.1 3.3 4.8 0 .7 3.3 4.1 3.3 4.8 0" stroke="#f3a583" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const icon = (body) =>
  `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICONS = {
  photo: icon('<rect x="3.5" y="4" width="17" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.7"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>'),
  quote: icon('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-5 4v-4A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 8.5h7M8.5 11.8h4"/>'),
  poem: icon('<path d="M20 4c-8 0-13 5-14 13l-2 3"/><path d="M20 4c.5 7-4 12-13 12M10.5 12.5H15"/>'),
  doodle: icon('<path d="m4 20 1.2-4.7L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.7 18.8Z"/><path d="m14 6.5 3.5 3.5"/>'),
  template: icon('<path d="M12 3.5c.8 5 3 7.2 8 8-5 .8-7.2 3-8 8-.8-5-3-7.2-8-8 5-.8 7.2-3 8-8Z"/>'),
  dice: icon('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.8"/>'),
  close: icon('<path d="m6 6 12 12M18 6 6 18"/>'),
  rotateLeft: icon('<path d="M4 5v5h5"/><path d="M4.8 10A8 8 0 1 1 4 13.5"/>'),
  rotateRight: icon('<path d="M20 5v5h-5"/><path d="M19.2 10A8 8 0 1 0 20 13.5"/>'),
  undo: icon('<path d="M8.5 5 4 9.5l4.5 4.5"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  redo: icon('<path d="m15.5 5 4.5 4.5-4.5 4.5"/><path d="M19.5 9.5H10a5.5 5.5 0 0 0 0 11h3"/>'),
  stamp: icon('<path d="M9.5 13.5c0-3-1.7-3.7-1.7-6.1a4.2 4.2 0 0 1 8.4 0c0 2.4-1.7 3.1-1.7 6.1"/><path d="M4.5 17.5a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4ZM5 21h14"/>'),
  pen: icon('<path d="m4 20 1.2-4.7L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.7 18.8Z"/>'),
  brush: icon('<path d="M20.5 3.5c-4.5 1.5-8.5 5-11 9l2.5 2.5c4-2.5 7.5-6.5 8.5-11.5Z"/><path d="M8.5 13.5c-3 0-3.5 2-3.5 4 0 1.3-.8 2-2 2.3 3.5 1.7 8.5 1 8.5-3.8"/>'),
  shade: icon('<path d="m8 13 8.5-8.5 4 4L12 17H8Z"/><path d="M8 17l-2.5 2.5H11M4 21.5h16"/>'),
  dots: icon('<path d="M5 17.5h.01M9.5 12h.01M14.5 9h.01M19 5h.01M12.5 18.5h.01M18.5 14h.01" stroke-width="3.6"/>'),
  eraser: icon('<path d="m4.5 14.5 9-9a2 2 0 0 1 2.8 0l3.7 3.7a2 2 0 0 1 0 2.8L12 20H8.5l-4-4a1.1 1.1 0 0 1 0-1.5Z"/><path d="m9 10 6.5 6.5M12 20h8"/>'),
  minus: icon('<path d="M5 12h14"/>'),
  plus: icon('<path d="M5 12h14M12 5v14"/>'),
  flip: icon('<path d="M12 3.5v17" stroke-dasharray="2.5 3.5"/><path d="M8.5 7v10H3ZM15.5 7v10H21Z"/>'),
  trash: icon('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.3 11v4.5M13.7 11v4.5"/>'),
  upload: icon('<path d="M12 15.5V4.5m0 0L7.5 9M12 4.5 16.5 9"/><path d="M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15"/>'),
  arrow: icon('<path d="M4.5 12h15m0 0-6-6m6 6-6 6"/>'),
  instagram: icon('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01" stroke-width="2.8"/>'),
  globe: icon('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17Z"/>')
};
