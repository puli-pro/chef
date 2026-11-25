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
| `icons/` | `cake.png` | Celebration, party, anniversary events |
| `icons/` | `music.png` | Sangeet events |
| `icons/` | `flower.png` | Ceremony events (haldi, mehndi) |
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

`icons/` holds app-ready 256 x 256 PNGs made from your downloads (backgrounds removed, square). The untouched originals are in `originals/`.

- `cake.png` and `flower.png` are still missing, so those two use the built-in drawings.
- The chef hat (Pixta) and gramophone (Alamy) files are watermarked stock previews. Replace them with licensed or free-to-use images before launch.
- The wedding image is a mangalsutra, which reads clearly as "marriage" at small sizes.
