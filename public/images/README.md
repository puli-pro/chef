# Images

Drop your own artwork here. The app already looks for these exact file names and
uses them automatically; until a file exists it shows the built-in drawing instead,
so nothing breaks while you collect images.

## Where each file goes

| Folder | File name | Used for |
|---|---|---|
| `icons/` | `google-maps.png` | Directions buttons (ticket and Schedule) |
| `icons/` | `whatsapp.png` | WhatsApp buttons |
| `icons/` | `thali.png` | Wedding events |
| `icons/` | `temple.png` | Festival, puja, temple events |
| `icons/` | `cake.jpg` | Celebration, party, anniversary events |
| `icons/` | `music.png` | Sangeet events |
| `icons/` | `house-ceremony.jpg` | Ceremony events (haldi, mehndi, griha pravesh) |
| `icons/` | `baby-shower.jpg` | Baby shower, godh bharai, seemantham |
| `icons/` | `chef-hat.png` | Any other catering event |
| `food/` | any | Dish photos for the planner (name them after the dish, e.g. `paneer-tikka.webp`) |
| `hero/` | any | Landing page and booking hero images |
| `brands/` | any | Logos |

## Tips

- Icons: square, transparent background, at least 128 x 128 px (256 x 256 for sharp screens). PNG or WebP.
- Photos: WebP or JPG, around 1600 px wide, under 300 KB each.
- Different extension (for example `.svg` or `.webp`)? Change the name in `src/components/ui/asset-image.tsx`, one line per file.
- Only use images you have the right to use. Google Maps and WhatsApp logos have brand guidelines.

## What is here now

`icons/` holds the app-ready images made from your downloads. The untouched originals are in `originals/`.

- Transparent 384 px PNGs: `thali`, `temple`, `music`, `chef-hat`, `google-maps`, `whatsapp`.
- Square 512 px photos (JPG): `cake` (Anniversary), `house-ceremony` (kalash on rangoli), `baby-shower`.
- The wedding image is a mangalsutra, cropped so both pendants are complete.
- The chef hat (Pixta) and gramophone (Alamy) files are watermarked stock previews. Replace them with licensed or free-to-use images before launch.

## Food photographs (home page)

`food/<dish id>.jpg` for each dish listed in `src/components/booking/food-photos.ts`. They are cropped round and framed by the code, so just save a photo of the same name (dish roughly centred, 1000px or wider). The current files are temporary stand-ins from Wikimedia Commons; see `food/CREDITS.md`.
