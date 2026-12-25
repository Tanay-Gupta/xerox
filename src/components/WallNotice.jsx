'use client';

import { useEffect, useState } from 'react';

/** Blank papers while the wall loads. The backend can take a while to wake up, so say something after a bit. */
export function WallSkeleton({ count = 6 }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="wall-loading">
      <div className="wall-blanks" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      </div>
      <p role="status">{slow ? 'The cat was napping. Waking it up, one moment.' : 'Getting the prints…'}</p>
    </div>
  );
}

export function WallError({ message, onRetry }) {
  return (
    <div className="wall-note" role="alert">
      <h3>The wall didn’t load</h3>
      <p>{message}</p>
      <button type="button" className="btn" onClick={onRetry}>Try again</button>
    </div>
  );
}
