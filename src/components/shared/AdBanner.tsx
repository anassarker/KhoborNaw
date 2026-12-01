import React, { useEffect, useState } from 'react';
import { contentService } from '../../lib/contentService';
import type { Ad } from '../../lib/supabase';

interface AdBannerProps {
  position: 'header' | 'sidebar' | 'footer' | 'in-content';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ position, className = '' }) => {
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    let active = true;
    contentService.getAds(position).then(data => {
      if (active) setAds(data);
    }).catch(() => { if (active) setAds([]); });

    return () => {
      active = false;
    };
  }, [position]);

  if (ads.length === 0) return null;

  return (
    <div className={`ad-container ${className}`}>
      {ads.map((ad) => (
        <div
          key={ad.id}
          dangerouslySetInnerHTML={{ __html: ad.code }}
          className="w-full overflow-hidden"
        />
      ))}
    </div>
  );
};
