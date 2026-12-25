'use client';

import { memo, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ToastProvider';
import { STUDIO_HTML, SUBMIT_MODAL_HTML } from '@/lib/studio-markup';
import { mountStudio } from '@/lib/studio-engine';
import { DRAFT_KEY } from '@/lib/site';
import { getStudioSnapshot, refreshStudioStatus } from '@/lib/studio-status';

const VALID_MODES = ['photo', 'quote', 'poem', 'doodle', 'template'];

/*
 * IMPORTANT: React 19 re-applies `dangerouslySetInnerHTML` whenever it receives a
 * NEW `{ __html }` object, even if the string is identical. If that happens after
 * mountStudio() has bound its listeners, React silently replaces the whole studio
 * DOM: the preview goes blank and every button stops working.
 *
 * So the markup object is created once at module level, and the host element is a
 * memoised component that never re-renders. React renders it once (SSR/hydration)
 * and after that the studio DOM belongs only to the engine.
 */
const STUDIO_MARKUP = { __html: STUDIO_HTML };

const StudioHost = memo(function StudioHost({ hostRef }) {
  return <div ref={hostRef} dangerouslySetInnerHTML={STUDIO_MARKUP} suppressHydrationWarning />;
});

/** Reads (and clears) the words someone typed into the printer on the home page. */
function takeDraft() {
  try {
    const text = window.sessionStorage.getItem(DRAFT_KEY) || '';
    window.sessionStorage.removeItem(DRAFT_KEY);
    return text.slice(0, 260);
  } catch {
    return '';
  }
}

/** The print studio. React renders the markup once, then src/lib/studio-engine.js runs it. */
export default function StudioClient() {
  const rootRef = useRef(null);
  const studioRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const draftRef = useRef(null); // survives Strict Mode's second mount
  const toastRef = useRef(showToast);
  toastRef.current = showToast;

  const modeParam = searchParams.get('mode');
  const surpriseParam = searchParams.get('surprise') === '1';

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    // Fresh DOM on every mount so listeners are never bound twice (React Strict Mode safe)
    root.innerHTML = STUDIO_HTML;

    // The send dialog lives outside <main>, because openModal() makes <main>,
    // the header and the footer inert while it's open.
    const modalHost = document.createElement('div');
    modalHost.innerHTML = SUBMIT_MODAL_HTML;
    document.body.appendChild(modalHost);

    const initialMode = VALID_MODES.includes(modeParam) ? modeParam : 'photo';
    draftRef.current ??= initialMode === 'quote' ? takeDraft() : '';
    const studio = mountStudio({
      initialMode,
      initialText: draftRef.current,
      surprise: surpriseParam,
      showToast: (msg) => toastRef.current(msg),
      isNapping: () => getStudioSnapshot().status?.available === false,
      onSubmitted: () => refreshStudioStatus({ force: true }),
      goToWall: () => router.push('/wall')
    });
    studioRef.current = studio;

    return () => {
      studio.destroy();
      studioRef.current = null;
      modalHost.remove();
    };
    // Mount once; later ?mode= changes are handled by the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle /studio?mode=... navigations while the studio is already mounted
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (studioRef.current && VALID_MODES.includes(modeParam)) {
      studioRef.current.switchMode(modeParam, surpriseParam);
    }
  }, [modeParam, surpriseParam]);

  return (
    <section id="view-studio" className="view-section" aria-label="Print studio">
      <StudioHost hostRef={rootRef} />
    </section>
  );
}
