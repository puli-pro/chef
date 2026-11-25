import React, { useId } from 'react';
import { withAsset } from '@/components/ui/asset-image';

type IconProps = { className?: string };

/** Google Maps style pin (four-colour), for every Directions button. */
function MapsDrawing({ className = 'h-5 w-5' }: IconProps) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <defs>
        <clipPath id={id}>
          <path d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.4 7.5 13.5 7.5 13.5S19.5 14.4 19.5 9A7.5 7.5 0 0 0 12 1.5z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x="0" y="0" width="24" height="9.2" fill="#EA4335" />
        <polygon points="0,9.2 12,9.2 12,24 0,24" fill="#4285F4" />
        <polygon points="12,9.2 24,9.2 24,24 12,24" fill="#FBBC04" />
        <polygon points="7,15.5 17,15.5 12,24" fill="#34A853" />
      </g>
      <circle cx="12" cy="9" r="3" fill="#fff" />
    </svg>
  );
}

/** WhatsApp logo (Simple Icons, CC0), in WhatsApp green. */
function WhatsAppDrawing({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="#25D366">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/** A thali: round steel plate with its small bowls. Used for weddings. */
function ThaliDrawing({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="6.4" strokeWidth="1.1" />
      <circle cx="12" cy="8.4" r="1.6" />
      <circle cx="15.6" cy="12" r="1.6" />
      <circle cx="12" cy="15.6" r="1.6" />
      <circle cx="8.4" cy="12" r="1.6" />
    </svg>
  );
}

/** A temple with a shikhara spire. Used for festivals, pujas and temple catering. */
function TempleDrawing({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v2.4" />
      <path d="M12 4.4c-1.9 1.9-3.3 4.4-3.6 7.6h7.2c-.3-3.2-1.7-5.7-3.6-7.6z" />
      <path d="M5.5 12h13v9h-13z" />
      <path d="M10 21v-3.2a2 2 0 0 1 4 0V21" />
      <path d="M5.5 12c0-1.5.6-2.7 1.6-3.5" />
      <path d="M18.5 12c0-1.5-.6-2.7-1.6-3.5" />
      <path d="M3 21h18" />
    </svg>
  );
}

// Each icon uses /public/images/icons/<name>.png when it exists, otherwise the drawing above
export const MapsIcon = withAsset('maps', MapsDrawing);
export const WhatsAppIcon = withAsset('whatsapp', WhatsAppDrawing);
export const ThaliIcon = withAsset('thali', ThaliDrawing);
export const TempleIcon = withAsset('temple', TempleDrawing);
