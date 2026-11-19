'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { soundEngine } from '@/lib/sound';

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'ink' | 'vacant' | 'booked' | 'saffron' | 'cream' | 'copper';
  sound?: 'click' | 'thud' | 'chime' | 'none';
  children: React.ReactNode;
}

export function Button3D({
  variant = 'ink',
  sound = 'click',
  className,
  children,
  onClick,
  ...props
}: Button3DProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (sound === 'click') soundEngine.playClick();
    else if (sound === 'thud') soundEngine.playThud();
    else if (sound === 'chime') soundEngine.playBrassChime();

    if (onClick) onClick(e);
  };

  const variantClass = {
    ink: '',
    vacant: 'kbtn-vacant',
    booked: 'kbtn-booked',
    saffron: 'kbtn-saffron',
    cream: 'kbtn-cream',
    copper: 'kbtn-copper',
  }[variant];

  return (
    <button
      className={cn('kbtn', variantClass, className)}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}
