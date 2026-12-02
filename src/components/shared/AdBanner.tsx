import React, { useEffect, useRef, useState } from 'react';
import { contentService } from '../../lib/contentService';
import type { Ad } from '../../lib/supabase';

interface AdBannerProps {
  position: 'header' | 'sidebar' | 'footer' | 'in-content';
  className?: string;
}

/**
 * Scripts inserted via innerHTML never execute, so ad-network code pasted
 * into the ads table would render as dead markup. Swap every <script> in
 * the rendered slot for a real script element (same attributes, same
 * document order) so the network code actually runs.
 */
function activateScripts(root: HTMLElement): void {
  root.querySelectorAll('script').forEach((old) => {
    const el = document.createElement('script');
    for (const attr of Array.from(old.attributes)) {
      el.setAttribute(attr.name, attr.value);
    }
    if (old.textContent) el.textContent = old.textContent;
    old.replaceWith(el);
  });
}

export const AdBanner: React.FC<AdBannerProps> = ({ position, className = '' }) => {
  const [ads, setAds] = useState<Ad[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    contentService.getAds(position).then(data => {
      if (active) setAds(data);
    }).catch(() => { if (active) setAds([]); });

    return () => {
      active = false;
    };
  }, [position]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || ads.length === 0) return;
    root.querySelectorAll<HTMLElement>('[data-ad-slot]').forEach((slot) => {
      if (slot.dataset.activated) return;
      slot.dataset.activated = 'true';
      activateScripts(slot);
    });
  }, [ads]);

  if (ads.length === 0) return null;

  return (
    <div ref={containerRef} className={`ad-container ${className}`}>
      {ads.map((ad) => (
        <div
          key={ad.id}
          data-ad-slot
          dangerouslySetInnerHTML={{ __html: ad.code }}
          className="w-full overflow-hidden"
        />
      ))}
    </div>
  );
};
