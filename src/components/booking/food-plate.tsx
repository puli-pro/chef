import React from 'react';
import Image from 'next/image';
import type { HomeDish } from './food-photos';

export interface PlatePhotoSource {
  photo: string;
  pos?: string;
  zoom?: number;
}

/**
 * A dish photograph, cropped round and framed like a plate lifted off the table:
 * a white ceramic rim, a soft shadow, a light grade so photos from different cameras sit together,
 * and a faint inner shade that hides ragged photo edges. Used everywhere a dish appears.
 */
export function FoodPlate({
  dish, sizes, priority = false, rim = 6, className = '',
}: {
  dish: HomeDish | PlatePhotoSource;
  sizes: string;
  priority?: boolean;
  /** Width of the white ceramic rim in px */
  rim?: number;
  className?: string;
}) {
  const pos = dish.pos ?? '50% 50%';
  const zoom = dish.zoom ?? 1.08;
  return (
    <span
      className={`relative block aspect-square rounded-full bg-[var(--bg-raised)] ${className}`}
      style={{
        padding: rim,
        boxShadow: '0 0 0 1px var(--line-default), 0 26px 40px -14px rgb(60 40 10 / 0.42), 0 8px 14px -6px rgb(60 40 10 / 0.25)',
      }}
    >
      <span className="relative block h-full w-full overflow-hidden rounded-full bg-[var(--bg-sunken)]">
        <Image
          src={dish.photo}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          draggable={false}
          className="select-none object-cover"
          style={{
            objectPosition: pos,
            transform: `scale(${zoom})`,
            filter: 'saturate(1.1) contrast(1.05) brightness(1.02)',
          }}
        />
        {/* inner shade, then a soft window-light highlight */}
        <span aria-hidden className="absolute inset-0 rounded-full shadow-[inset_0_0_32px_rgb(30_20_5/0.28)]" />
        <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 28% 22%, rgb(255 255 255 / 0.22), transparent 46%)' }} />
      </span>
    </span>
  );
}
