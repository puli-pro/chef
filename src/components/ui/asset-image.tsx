'use client';

import React, { useState } from 'react';

/**
 * Every custom image the app looks for. Put the file in `public/images/...` with this name and it
 * replaces the built-in drawing automatically. To use another format, change the path here.
 */
export const ASSET_FILES = {
  maps: '/images/icons/google-maps.png',
  whatsapp: '/images/icons/whatsapp.png',
  thali: '/images/icons/thali.png',
  temple: '/images/icons/temple.png',
  cake: '/images/icons/cake.jpg',
  music: '/images/icons/music.png',
  'house-ceremony': '/images/icons/house-ceremony.jpg',
  'baby-shower': '/images/icons/baby-shower.jpg',
  'chef-hat': '/images/icons/chef-hat.png',
} as const;

export type AssetName = keyof typeof ASSET_FILES;
type IconComponent = React.ComponentType<{ className?: string }>;

/** Names whose file was not found: asked for once per page load, then the fallback is used straight away. */
const missing = new Set<AssetName>();

/** Shows the image from /public/images if it exists, otherwise the built-in fallback. */
export function AssetIcon({ name, fallback, className = '' }: { name: AssetName; fallback: React.ReactNode; className?: string }) {
  const [failed, setFailed] = useState(() => missing.has(name));
  if (failed) return <>{fallback}</>;
  const fit = /\bobject-/.test(className) ? '' : 'object-contain';
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={ASSET_FILES[name]} alt="" aria-hidden draggable={false} className={`${className} ${fit}`} onError={() => { missing.add(name); setFailed(true); }} />
  );
}

/** Wraps a built-in icon so a custom image, when present, takes its place. */
export function withAsset(name: AssetName, Fallback: IconComponent): IconComponent {
  const Wrapped = ({ className = 'h-4 w-4' }: { className?: string }) => (
    <AssetIcon
      name={name}
      className={className}
      fallback={
        // In a full-size holder the built-in drawing keeps a margin so it does not touch the edge
        className.includes('h-full')
          ? <span className={`${className} flex items-center justify-center`}><Fallback className="h-[68%] w-[68%]" /></span>
          : <Fallback className={className} />
      }
    />
  );
  Wrapped.displayName = `Asset(${name})`;
  return Wrapped;
}
