'use client';

import { useEffect, useRef } from 'react';

export default function HomePage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const focusIframe = () => {
      if (iframeRef.current) {
        iframeRef.current.focus();
        iframeRef.current.contentWindow?.focus();
      }
    };
    focusIframe();
    const onKeyDown = () => {
      if (iframeRef.current && document.activeElement !== iframeRef.current) {
        iframeRef.current.focus();
        iframeRef.current.contentWindow?.focus();
      }
    };
    window.addEventListener('click', focusIframe);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', focusIframe);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none">
      <iframe
        ref={iframeRef}
        src="/index.html?v=20261231-v5"
        title="Racing Royale Auto"
        className="w-full h-full border-0 block"
        allow="autoplay; fullscreen; gamepad; xr-spatial-tracking"
      />
    </main>
  );
}
