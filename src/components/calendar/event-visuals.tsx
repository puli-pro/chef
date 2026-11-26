import React from 'react';
import { Baby, Cake as CakeBase, ChefHat as ChefHatBase, Flower2, Music as MusicBase } from 'lucide-react';
import { withAsset, type AssetName } from '@/components/ui/asset-image';
import { TempleIcon, ThaliIcon } from './brand-icons';

type IconComponent = React.ComponentType<{ className?: string }>;

const Cake = withAsset('cake', CakeBase);
const ChefHat = withAsset('chef-hat', ChefHatBase);
const Music = withAsset('music', MusicBase);
const Ceremony = withAsset('house-ceremony', Flower2);
const BabyShower = withAsset('baby-shower', Baby);

/**
 * Event-type icons, chosen from the booking name. First match wins, so "Kapoor Sangeet and Reception"
 * is a sangeet, and "Wedding Reception" is a wedding.
 *   wedding / marriage       thali
 *   celebration / party      cake
 *   festival / puja / temple temple
 *   sangeet / music          music note
 *   ceremony (haldi, griha)  kalash on rangoli
 *   baby shower              baby shower photo
 *   anything else            chef hat
 */
const KINDS: { test: RegExp; icon: IconComponent; label: string; asset: AssetName }[] = [
  { test: /sangeet|music|concert|garba|dandiya|\bdj\b/i, icon: Music, label: 'Sangeet', asset: 'music' },
  { test: /festival|puja|pooja|temple|mandir|prasad|navratri|diwali|holi|ganesh|ganpati|satyanarayan|bhandara|langar|janmashtami|dussehra|durga/i, icon: TempleIcon, label: 'Festival', asset: 'temple' },
  { test: /baby\s*shower|godh\s*bharai|seemantham|valaikaappu|simantham/i, icon: BabyShower, label: 'Baby shower', asset: 'baby-shower' },
  { test: /haldi|mehndi|mehendi|tilak|ceremony|sagai|roka|mundan|namkaran|griha|house\s*warming|housewarming|pravesh|kalash/i, icon: Ceremony, label: 'Ceremony', asset: 'house-ceremony' },
  { test: /wedding|marriage|vivah|shaadi|shadi|varmala|baraat|engagement/i, icon: ThaliIcon, label: 'Wedding', asset: 'thali' },
  { test: /anniversary|jubilee|birthday|bday|party|reception|gala|celebration|farewell|graduation|retirement|cocktail|kitty/i, icon: Cake, label: 'Celebration', asset: 'cake' },
];

export function eventKind(name: string): { icon: IconComponent; label: string; asset: AssetName } {
  return KINDS.find((k) => k.test.test(name)) ?? { icon: ChefHat, label: 'Catering', asset: 'chef-hat' };
}

/** The key shown to users: what each icon means. */
export const ICON_KEY: { icon: IconComponent; label: string; hint: string }[] = [
  { icon: ThaliIcon, label: 'Wedding', hint: 'Marriage, vivah, baraat, engagement' },
  { icon: Cake, label: 'Celebration', hint: 'Party, anniversary, birthday, reception' },
  { icon: TempleIcon, label: 'Festival', hint: 'Puja, temple, prasad, bhandara, Diwali' },
  { icon: Music, label: 'Sangeet', hint: 'Sangeet, garba, dandiya, music nights' },
  { icon: Ceremony, label: 'Ceremony', hint: 'Haldi, mehndi, tilak, sagai, griha pravesh' },
  { icon: BabyShower, label: 'Baby shower', hint: 'Baby shower, godh bharai, seemantham' },
  { icon: ChefHat, label: 'Catering', hint: 'Anything else' },
];

/** Icon that gives a small wiggle when its day cell or row is hovered or focused (see .icon-wiggle in globals.css). */
export function EventGlyph({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const { icon: Icon } = eventKind(name);
  return <Icon className={`${className} icon-wiggle`} />;
}
