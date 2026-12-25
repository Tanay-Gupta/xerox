/**
 * The drawings used around the site, as SVG strings.
 *
 * They are strings (not JSX) because the studio renders plain HTML through its own
 * engine, and the cat printer has to look the same there as it does on the home page.
 * In React, render them with <Art svg={...} />.
 *
 * `uid` keeps clipPath ids unique when a drawing appears more than once on a page.
 * Elements with data-look are nudged towards the cursor by <LookAround />.
 */
const INK = '#151515';

/**
 * The cat printer. The slot is 57 units down from the top of a 300 x 236 drawing, which is
 * where the CSS lines up the paper. `slot` is its width, for wide or narrow paper.
 */
export function catPrinterSvg(uid = 'p', slot = 152) {
  return `<svg class="cat-printer" viewBox="0 0 300 236" fill="none" aria-hidden="true" focusable="false">
  <defs><clipPath id="${uid}-body"><rect x="20" y="42" width="260" height="180" rx="54"/></clipPath></defs>
  <g class="cp-body">
    <rect x="62" y="204" width="58" height="29" rx="14.5" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <rect x="180" y="204" width="58" height="29" rx="14.5" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <g class="cp-ear cp-ear-l">
      <path d="M36 88 46 20c1.4-10 9-13 17-7l52 40Z" fill="#61A9F5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M54 58 59 34l24 19Z" fill="#EF8CDE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <g class="cp-ear cp-ear-r">
      <path d="M264 88 254 20c-1.4-10-9-13-17-7l-52 40Z" fill="#61A9F5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M246 58 241 34l-24 19Z" fill="#EF8CDE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <rect x="20" y="42" width="260" height="180" rx="54" fill="#61A9F5"/>
    <g clip-path="url(#${uid}-body)">
      <path d="M290 30v200H20v-24c40 6 92 8 140 2 66-8 96-52 98-118 .6-22-4-44-14-60Z" fill="#3F8CE4"/>
      <path d="M38 118c0-32 12-50 34-58" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".75"/>
      <circle cx="36" cy="138" r="4" fill="#fff" opacity=".75"/>
    </g>
    <rect x="20" y="42" width="260" height="180" rx="54" stroke="${INK}" stroke-width="5"/>
    <rect x="${150 - slot / 2}" y="51" width="${slot}" height="13" rx="6.5" fill="${INK}"/>
    <g class="cp-blush" fill="#FF9CC6"><ellipse cx="76" cy="154" rx="15" ry="9"/><ellipse cx="224" cy="154" rx="15" ry="9"/></g>
    <g class="cp-eyes" data-look="7">
      <g class="cp-eyes-open">
        <ellipse cx="104" cy="126" rx="12" ry="15" fill="${INK}"/><ellipse cx="196" cy="126" rx="12" ry="15" fill="${INK}"/>
        <circle cx="108" cy="120" r="4.5" fill="#fff"/><circle cx="200" cy="120" r="4.5" fill="#fff"/>
        <circle cx="100" cy="132" r="2" fill="#fff"/><circle cx="192" cy="132" r="2" fill="#fff"/>
      </g>
      <path class="cp-eyes-happy" d="M90 130c4-14 24-14 28 0M182 130c4-14 24-14 28 0" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    </g>
    <path d="M143 142h14l-7 8Z" fill="#FF6B70" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M130 156c3 11 17 11 20 0 3 11 17 11 20 0" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 142 8 134M44 156 8 160M256 142l36-8M256 156l36 4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle class="cp-led" cx="150" cy="194" r="8" fill="#C9F04B" stroke="${INK}" stroke-width="4"/>
  </g>
</svg>`;
}

/** The studio supervisor: a round calico who doesn't do much. */
export function calicoSvg(uid = 'c') {
  return `<svg class="calico" viewBox="0 0 260 300" fill="none" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${uid}-head"><path d="M36 100 42 32c1-13 10-17 21-9l34 24c21-6 45-6 66 0l34-24c11-8 20-4 21 9l6 68c7 48-29 78-94 78s-101-30-94-78Z"/></clipPath>
    <clipPath id="${uid}-torso"><path d="M66 158c-24 44-32 84-26 122 1 9 7 14 16 14h148c9 0 15-5 16-14 6-38-2-78-26-122Z"/></clipPath>
  </defs>
  <g class="calico-tail">
    <path d="M206 270c42 2 52-26 38-50-8-14-2-28 8-32" stroke="${INK}" stroke-width="27" stroke-linecap="round"/>
    <path d="M206 270c42 2 52-26 38-50-8-14-2-28 8-32" stroke="#FFB644" stroke-width="17" stroke-linecap="round"/>
  </g>
  <path d="M66 158c-24 44-32 84-26 122 1 9 7 14 16 14h148c9 0 15-5 16-14 6-38-2-78-26-122Z" fill="#fff"/>
  <g clip-path="url(#${uid}-torso)">
    <path d="M182 150c-20 40-14 82 18 98l40-10v-90Z" fill="#FFB644"/>
    <path d="M40 176h180c-10 18-40 26-90 26s-80-8-90-26Z" fill="${INK}" opacity=".12"/>
  </g>
  <path d="M66 158c-24 44-32 84-26 122 1 9 7 14 16 14h148c9 0 15-5 16-14 6-38-2-78-26-122Z" stroke="${INK}" stroke-width="5"/>
  <path d="M88 294c-14 0-20-8-20-17s8-16 21-16 21 7 21 16-7 17-22 17ZM172 294c14 0 20-8 20-17s-8-16-21-16-21 7-21 16 7 17 22 17Z" fill="#fff" stroke="${INK}" stroke-width="5"/>
  <g class="calico-head">
    <path d="M36 100 42 32c1-13 10-17 21-9l34 24c21-6 45-6 66 0l34-24c11-8 20-4 21 9l6 68c7 48-29 78-94 78s-101-30-94-78Z" fill="#fff"/>
    <g clip-path="url(#${uid}-head)">
      <path d="M138 30c4 34 14 60 40 66 24 5 44-2 60-10V0h-90Z" fill="#FFB644"/>
      <path d="M20 0h70l-2 44c-8 20-30 30-60 26Z" fill="#3A3A3A"/>
    </g>
    <path d="M54 58 58 36l20 15Z" fill="#EF8CDE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M206 58 202 36l-20 15Z" fill="#EF8CDE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M36 100 42 32c1-13 10-17 21-9l34 24c21-6 45-6 66 0l34-24c11-8 20-4 21 9l6 68c7 48-29 78-94 78s-101-30-94-78Z" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <g fill="#FF9CC6"><ellipse cx="68" cy="134" rx="14" ry="8"/><ellipse cx="192" cy="134" rx="14" ry="8"/></g>
    <g class="cp-eyes" data-look="6">
      <g class="cp-eyes-open">
        <ellipse cx="90" cy="110" rx="10" ry="13" fill="${INK}"/><ellipse cx="170" cy="110" rx="10" ry="13" fill="${INK}"/>
        <circle cx="93.5" cy="105" r="3.8" fill="#fff"/><circle cx="173.5" cy="105" r="3.8" fill="#fff"/>
      </g>
      <path class="cp-eyes-happy" d="M78 113c3-12 21-12 24 0M158 113c3-12 21-12 24 0" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
    </g>
    <path d="M123 122h14l-7 8Z" fill="#FF6B70" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M112 136c3 10 15 10 18 0 3 10 15 10 18 0" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M46 120 14 113M46 133 12 136M214 120l32-7M214 133l34 3" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  </g>
</svg>`;
}

/** Small cat face used as the logo. */
export const LOGO_SVG = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
  <path d="M6 23 8 8c.3-3 2.8-4 5-2l7 5c2.6-.5 5.4-.5 8 0l7-5c2.2-2 4.7-1 5 2l2 15c1.3 12-5 18-18 18S4.7 35 6 23Z" fill="#61A9F5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="17" cy="25" r="2.7" fill="${INK}"/><circle cx="31" cy="25" r="2.7" fill="${INK}"/>
  <path d="M20 31c.6 2.6 3.4 2.6 4 0 .6 2.6 3.4 2.6 4 0" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const icon = (body) =>
  `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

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
  upload: icon('<path d="M12 15.5V4.5m0 0L7.5 9M12 4.5 16.5 9"/><path d="M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15"/>'),
  arrow: icon('<path d="M4.5 12h15m0 0-6-6m6 6-6 6"/>'),
  instagram: icon('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01" stroke-width="2.8"/>'),
  globe: icon('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17Z"/>')
};
