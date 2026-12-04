export type OccasionId = 'wedding' | 'reception' | 'sangeet' | 'haldi';
export type ServiceId = 'buffet' | 'thali' | 'live_counters';
export type Diet = 'pure_veg' | 'jain';

export const OCCASIONS: { id: OccasionId; label: string; banquet: string }[] = [
  { id: 'wedding', label: 'Wedding', banquet: 'Wedding Banquet' },
  { id: 'reception', label: 'Reception', banquet: 'Reception Banquet' },
  { id: 'sangeet', label: 'Sangeet', banquet: 'Sangeet Dinner' },
  { id: 'haldi', label: 'Haldi', banquet: 'Haldi Lunch' },
];

export const SERVICES: {
  id: ServiceId; title: string; note: string; mult: number;
  mode: 'buffet_self_service' | 'plated_thali' | 'live_food_counters';
}[] = [
  { id: 'buffet', title: 'Royal buffet', note: 'Heated handis, runners at every table', mult: 1, mode: 'buffet_self_service' },
  { id: 'thali', title: 'Sit-down thali', note: 'Seated panti service on kansa and silver', mult: 1.15, mode: 'plated_thali' },
  { id: 'live_counters', title: 'Live counters', note: 'Tandoor, jalebi kadhai, chaat and wok stations', mult: 1.25, mode: 'live_food_counters' },
];

export const PROMISES = [
  { key: 'quantity', title: 'The right quantity', text: 'Every dish is scaled to your guest count, with a safety margin, so a surprise baraat never leaves anyone hungry.' },
  { key: 'grocery', title: 'Grocery list on WhatsApp', text: 'An itemised list in your language, so you can buy from the merchant your family already trusts.' },
  { key: 'route', title: 'The truck finds the gate', text: 'A route pass keeps the van on highways and bypasses, away from narrow lanes, hours before the muhurat.' },
  { key: 'pure', title: 'Pure veg and Jain kitchens', text: 'Separate vessels and root-free prep for Jain and Swaminarayan families, checked by the head chef.' },
];

export const MENU_CARD = [
  { dish: 'shahi-paneer', name: 'Shahi Malai Kofta and Paneer', local: 'शाही मलाई कोफ्ता', course: 'Royal curry', note: 'Simmered in pure desi ghee and a velvet cashew gravy.' },
  { dish: 'dal-makhani', name: 'Bukhara Dal Makhani', local: 'बुखारा दाल मखनी', course: 'Slow lentils', note: 'Sixteen hours on a low flame, finished with white butter.' },
  { dish: 'biryani', name: 'Awadhi Dum Biryani', local: 'अवधी दम बिरयानी', course: 'Rice', note: 'Aged basmati, hand-pounded saffron, whole mace and cardamom.' },
  { dish: 'butter-naan', name: 'Live Tawa Khurchan and Kulcha', local: 'लाइव तवा कुलचा', course: 'Tandoor counter', note: 'Clay-oven breads with spiced onion and potato, hot off the wall.' },
  { dish: 'jalebi', name: 'Kesar Jalebi with Rabdi', local: 'केसर जलेबी रबड़ी', course: 'Mithai counter', note: 'Thin golden spirals in saffron syrup under laccha rabdi.' },
  { dish: 'golgappa', name: 'Old Delhi Chaat and Golgappa', local: 'दिल्ली चाट गोलगप्पा', course: 'Street counter', note: 'Five flavoured waters, dahi bhalla and crisp palak patta chaat.' },
];

/** Sample words until real reviews are added. The page labels them as samples. */
export const HOST_NOTES = [
  { quote: 'Three days of functions and the food never ran short. The grocery list on WhatsApp let us buy from our own mandi people.', name: 'B. K. Singhania', place: 'Palace wedding, Jaipur' },
  { quote: 'Many of our elders are strict Jain. The kitchen was kept completely separate and nobody was kept waiting at the counters.', name: 'Hasmukhbhai Shah', place: 'Wedding, Ahmedabad' },
  { quote: 'The van and the tandoors reached the farmhouse before the morning ceremony. We did not have to chase anyone.', name: 'Col. R. S. Rathore', place: 'Farmhouse reception, Delhi NCR' },
];
