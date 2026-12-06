/**
 * The dishes shown on the home page, and the photograph for each.
 *
 * TO REPLACE A PHOTO: save your own picture as public/images/food/<id>.jpg (same name, the dish roughly centred,
 * any size from 1000px up). Nothing else changes: it is cropped round, graded and framed the same way.
 * If your photo sits off-centre in the frame, adjust `zoom` (1 = fill the circle) and `pos` (focus point) for that dish only.
 * The temporary stand-in photos and their credits are listed in public/images/food/CREDITS.md.
 */
export interface HomeDish {
  id: string;
  /** Photo path under /public */
  photo: string;
  /** Big title, two weights: the light word(s) then the bold word(s) */
  lead: string;
  main: string;
  /** Plain name, for lists and screen readers */
  name: string;
  local: string;
  course: string;
  blurb: string;
  /** Short badge shown on the plate */
  tag: string;
  /** Rupees per guest, where the kitchen has a rate; null when it is quoted with the live counters */
  rate: number | null;
  /** Colour behind the hero plate while this dish is shown (mixed from the brand tokens) */
  tint: string;
  /** Crop: scale and focus point inside the round frame */
  zoom: number;
  pos: string;
  /** Belt ring colour, by kind of dish */
  ring: 'curry' | 'bread' | 'rice' | 'sweet' | 'counter';
}

export const RING_COLOUR: Record<HomeDish['ring'], { label: string; colour: string }> = {
  curry: { label: 'Curries and lentils', colour: 'var(--signal)' },
  bread: { label: 'Breads and grill', colour: 'var(--accent-strong)' },
  rice: { label: 'Rice', colour: 'var(--brand)' },
  sweet: { label: 'Mithai', colour: 'var(--accent-ink)' },
  counter: { label: 'Live counters', colour: 'var(--status-vacant)' },
};

export const HOME_DISHES: HomeDish[] = [
  {
    id: 'thali', photo: '/images/food/thali.jpg', lead: 'The royal', main: 'Thali', name: 'The royal thali', local: 'शाही थाली',
    course: 'The full feast', blurb: 'Dal, sabzi, raita, breads and sweets on one banana-leaf thali, the way a wedding table is meant to look.',
    tag: 'Sit-down service', rate: null, tint: 'color-mix(in srgb, var(--brand) 38%, var(--bg-canvas))', zoom: 1.18, pos: '50% 52%', ring: 'rice',
  },
  {
    id: 'dal-makhani', photo: '/images/food/dal-makhani.jpg', lead: 'Bukhara', main: 'Dal Makhani', name: 'Bukhara Dal Makhani', local: 'बुखारा दाल मखनी',
    course: 'Slow lentils', blurb: 'Whole black lentils on a low flame for sixteen hours, finished with white butter and cream.',
    tag: 'Slow cooked', rate: 95, tint: 'color-mix(in srgb, var(--signal) 30%, var(--bg-canvas))', zoom: 1.12, pos: '50% 50%', ring: 'curry',
  },
  {
    id: 'shahi-paneer', photo: '/images/food/shahi-paneer.jpg', lead: 'Shahi', main: 'Malai Paneer', name: 'Shahi Malai Paneer', local: 'शाही मलाई पनीर',
    course: 'Royal curry', blurb: 'Soft paneer in a velvet cashew gravy, simmered in pure desi ghee and finished with mint.',
    tag: 'Pure desi ghee', rate: 140, tint: 'color-mix(in srgb, var(--accent) 48%, var(--bg-canvas))', zoom: 1.0, pos: '50% 50%', ring: 'curry',
  },
  {
    id: 'biryani', photo: '/images/food/biryani.jpg', lead: 'Dum', main: 'Biryani', name: 'Dum Biryani', local: 'दम बिरयानी',
    course: 'Rice', blurb: 'Aged basmati sealed and steamed with hand-pounded saffron, whole mace, cardamom and fried onions.',
    tag: 'Royal aroma', rate: 120, tint: 'color-mix(in srgb, var(--accent) 36%, var(--bg-canvas))', zoom: 1.3, pos: '50% 58%', ring: 'rice',
  },
  {
    id: 'butter-naan', photo: '/images/food/butter-naan.jpg', lead: 'Tandoori', main: 'Butter Naan', name: 'Tandoori Butter Naan', local: 'तंदूरी बटर नान',
    course: 'Clay-oven breads', blurb: 'Charred and blistered on the tandoor wall, brushed with white butter and served with paneer masala.',
    tag: 'Live counter', rate: 45, tint: 'color-mix(in srgb, var(--brand) 30%, var(--bg-canvas))', zoom: 1.05, pos: '50% 42%', ring: 'bread',
  },
  {
    id: 'paneer-tikka', photo: '/images/food/paneer-tikka.jpg', lead: 'Amritsari', main: 'Paneer Tikka', name: 'Amritsari Paneer Tikka', local: 'अमृतसरी पनीर टिक्का',
    course: 'From the grill', blurb: 'Cubes of paneer in hung-curd marinade, charred in the tandoor with peppers and onion.',
    tag: 'Hot off the grill', rate: 110, tint: 'color-mix(in srgb, var(--signal) 24%, var(--bg-canvas))', zoom: 1.08, pos: '50% 50%', ring: 'bread',
  },
  {
    id: 'gulab-jamun', photo: '/images/food/gulab jamun.jpg', lead: 'Angoori', main: 'Gulab Jamun', name: 'Angoori Gulab Jamun', local: 'अंगूरी गुलाब जामुन',
    course: 'Mithai', blurb: 'Soft mawa dumplings fried golden and soaked in cardamom syrup, served warm.',
    tag: 'Served warm', rate: 60, tint: 'color-mix(in srgb, var(--accent) 52%, var(--bg-canvas))', zoom: 1.22, pos: '50% 62%', ring: 'sweet',
  },
  {
    id: 'jalebi', photo: '/images/food/jalebi.jpg', lead: 'Kesar', main: 'Jalebi', name: 'Kesar Jalebi', local: 'केसर जलेबी',
    course: 'Live mithai counter', blurb: 'Thin golden spirals fried to order and dipped in saffron syrup, with laccha rabdi on the side.',
    tag: 'Live counter', rate: null, tint: 'color-mix(in srgb, var(--accent) 56%, var(--bg-canvas))', zoom: 1.05, pos: '50% 50%', ring: 'counter',
  },
  {
    id: 'golgappa', photo: '/images/food/golgappa.jpg', lead: 'Old Delhi', main: 'Golgappa', name: 'Old Delhi Golgappa', local: 'दिल्ली गोलगप्पा',
    course: 'Street counter', blurb: 'Crisp puris with five flavoured waters, filled in front of your guests as they ask.',
    tag: 'Guest favourite', rate: null, tint: 'color-mix(in srgb, var(--brand) 34%, var(--bg-canvas))', zoom: 1.2, pos: '46% 46%', ring: 'counter',
  },
];
