/**
 * Phones with "Desktop site" switched on get a 980px wide page that base.css zooms back to
 * phone size. These keep the JavaScript side in step with that.
 */
export const SQUEEZED = '(max-device-width: 600px) and (min-width: 900px) and (orientation: portrait)';

/** The width the layout is made for, which is what the breakpoints in the CSS mean. */
export const pageWidth = () => window.innerWidth / (Number(getComputedStyle(document.documentElement).zoom) || 1);

/** Screen distances have to be divided by this before they go into a transform. Older browsers already do that themselves. */
export const pageZoom = () => document.documentElement.currentCSSZoom || 1;

/** Where an element is, in the same pixels as clientX and clientY. */
export const boxOnScreen = (el) => {
  const { left, top, width } = el.getBoundingClientRect();
  const k = el.currentCSSZoom ? 1 : Number(getComputedStyle(document.documentElement).zoom) || 1;
  return { left: left * k, top: top * k, width: width * k };
};
