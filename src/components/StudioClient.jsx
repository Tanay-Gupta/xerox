'use client';

import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ToastProvider';
import { STUDIO_HTML, SUBMIT_MODAL_HTML } from '@/lib/studio-markup';
import { mountStudio } from '@/lib/studio-engine';
import { refreshStudioStatus, useStudioStatus } from '@/lib/studio-status';

const VALID_MODES = ['photo', 'quote', 'poem', 'doodle', 'template'];

/**
 * Print Creation Studio — renders the exact markup from the original index.html
 * and binds the original studio engine to it (see src/lib/studio-engine.js).
 */
export default function StudioClient() {
  const rootRef = useRef(null);
  const studioRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const statusState = useStudioStatus();

  const statusRef = useRef(statusState);
  statusRef.current = statusState;
  const toastRef = useRef(showToast);
  toastRef.current = showToast;

  const modeParam = searchParams.get('mode');
  const surpriseParam = searchParams.get('surprise') === '1';

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    // Fresh DOM on every mount so listeners are never bound twice (React Strict Mode safe)
    root.innerHTML = STUDIO_HTML;

    // The submission modal lives outside <main>, exactly like the original
    // (openModal() marks <main>, header and footer as inert while it's open).
    const modalHost = document.createElement('div');
    modalHost.innerHTML = SUBMIT_MODAL_HTML;
    document.body.appendChild(modalHost);

    const initialMode = VALID_MODES.includes(modeParam) ? modeParam : 'photo';
    const studio = mountStudio({
      initialMode,
      surprise: surpriseParam,
      showToast: (msg) => toastRef.current(msg),
      isNapping: () => statusRef.current?.status?.available === false,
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
    <section id="view-studio" className="view-section" aria-label="Print Creation Studio">
      <div ref={rootRef} dangerouslySetInnerHTML={{ __html: STUDIO_HTML }} suppressHydrationWarning />
    </section>
  );
}
