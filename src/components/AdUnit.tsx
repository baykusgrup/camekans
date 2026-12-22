'use client';

import { useEffect } from 'react';
import { SITE } from '@/lib/site';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Elle yerleştirilmiş AdSense reklam birimi.
 * Slot kimliği olmadan (sadece Auto Ads script'i ile) kullanılmaz.
 */
export default function AdUnit({ slot, format = 'auto' }: { slot: string; format?: string }) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* reklam engelleyici veya script yüklenmeden çağrıldıysa */
    }
  }, []);

  if (!slot) return null;

  return (
    <div className="ad-unit">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={SITE.adsenseClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
