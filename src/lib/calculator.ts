import { CateringEvent, CalculatedIngredientItem, Ingredient } from '@/types/catering';
import { MASTER_DISHES, MASTER_INGREDIENTS } from './mock-data';

export function calculateEventIngredients(
  event: CateringEvent,
  ingredientsCatalog: Ingredient[] = MASTER_INGREDIENTS
): CalculatedIngredientItem[] {
  const ingredientMap = new Map<string, Ingredient>(
    ingredientsCatalog.map((i) => [i.id, i])
  );
  const dishMap = new Map(MASTER_DISHES.map((d) => [d.id, d]));

  // Map to accumulate exact raw kilograms/liters per ingredient
  const aggregatedMap = new Map<
    string,
    {
      exactRawQty: number;
      ingredient: Ingredient;
    }
  >();

  const safetyBuffer = event.safetyBufferPercentage || 0.05;
  const serviceMultiplier = event.serviceMode === 'buffet_self_service' ? 1.15 : 1.0;

  for (const session of event.sessions) {
    const sessionPax =
      (session.expectedAdults + session.expectedChildren * 0.5) * serviceMultiplier;

    // Count dishes per course category in this session for buffet cannibalization
    const courseCounts: Record<string, number> = {};
    for (const dishId of session.selectedDishIds) {
      const dish = dishMap.get(dishId);
      if (dish) {
        courseCounts[dish.courseCategory] = (courseCounts[dish.courseCategory] || 0) + 1;
      }
    }

    for (const dishId of session.selectedDishIds) {
      const dish = dishMap.get(dishId);
      if (!dish) continue;

      const itemsInCourse = courseCounts[dish.courseCategory] || 1;
      const gamma = dish.courseCategory === 'main_curry' ? 0.45 : 0.60;
      const diversityFactor = Math.max(0.35, (1 + (itemsInCourse - 1) * gamma) / itemsInCourse);

      const effectivePax = sessionPax * diversityFactor;
      const scalingRatio = effectivePax / dish.baseServingBenchmark;

      for (const recipeItem of dish.ingredients) {
        const ing = ingredientMap.get(recipeItem.ingredientId);
        if (!ing) continue;

        const yieldFactor = ing.yieldFactor > 0 ? ing.yieldFactor : 1.0;
        const wastage = ing.wastagePercentage || 0.0;

        // Scientific scaling formula from Section 6 of PRD
        const rawRequirement =
          recipeItem.baseQuantity * scalingRatio * (1 / yieldFactor) * (1 + wastage) * (1 + safetyBuffer);

        if (!aggregatedMap.has(ing.id)) {
          aggregatedMap.set(ing.id, {
            exactRawQty: 0,
            ingredient: ing,
          });
        }

        const entry = aggregatedMap.get(ing.id)!;
        entry.exactRawQty += rawRequirement;
      }
    }
  }

  // Convert to formatted commercial line items
  const results: CalculatedIngredientItem[] = [];

  aggregatedMap.forEach(({ exactRawQty, ingredient }) => {
    const rawRounded = Math.round(exactRawQty * 100) / 100;
    const packSize = ingredient.commercialPackSize || 1;

    // Commercial wholesale packaging quantization
    const packCount = Math.ceil(exactRawQty / packSize);
    const commercialQty = packCount * packSize;

    let packDescription = `${commercialQty} ${ingredient.standardUnit}`;
    if (ingredient.commercialPackType === 'sack_50kg') {
      packDescription = `${packCount} x 50kg Bora (${commercialQty} kg)`;
    } else if (ingredient.commercialPackType === 'sack_25kg') {
      packDescription = `${packCount} x 25kg Katta (${commercialQty} kg)`;
    } else if (ingredient.commercialPackType === 'tin_15l') {
      packDescription = `${packCount} x 15L Tin (${commercialQty} L)`;
    } else if (ingredient.commercialPackSize > 1) {
      packDescription = `${packCount} x ${packSize} ${ingredient.standardUnit} packs`;
    }

    const estimatedCost = Math.round(commercialQty * ingredient.defaultCostPerUnit);

    results.push({
      ingredientId: ingredient.id,
      name: ingredient.name,
      vernacularName: pickVernacularName(ingredient, event.customer.preferredLanguages),
      category: ingredient.category,
      rawExactQuantity: rawRounded,
      roundedCommercialQuantity: commercialQty,
      unit: ingredient.standardUnit,
      commercialPackDescription: packDescription,
      estimatedCost,
    });
  });

  return results.sort((a, b) => a.category.localeCompare(b.category));
}

/**
 * Local-language name in the customer's first preferred Indian language that we have a translation for.
 * English is skipped (the English name is always shown alongside), falling back to Hindi, then English.
 */
export function pickVernacularName(ingredient: Ingredient, preferredLanguages: string[]): string {
  for (const lang of [...preferredLanguages, 'hi']) {
    if (lang === 'en') continue;
    const name = ingredient.vernacularNames[lang];
    if (name) return name;
  }
  return ingredient.name;
}

/** "Onions (ప్యాజ్)" — or just "Onions" when there is no different local name to show. */
export function displayName(item: Pick<CalculatedIngredientItem, 'name' | 'vernacularName'>): string {
  return item.vernacularName && item.vernacularName !== item.name ? `${item.name} (${item.vernacularName})` : item.name;
}

/** Splits totals by kind so kilograms and litres are never added together. */
export function summarizeQuantities(items: CalculatedIngredientItem[]): { weightKg: number; volumeL: number } {
  let weightKg = 0;
  let volumeL = 0;
  for (const item of items) {
    if (item.unit === 'kg') weightKg += item.rawExactQuantity;
    else if (item.unit === 'g') weightKg += item.rawExactQuantity / 1000;
    else if (item.unit === 'liter') volumeL += item.rawExactQuantity;
    else if (item.unit === 'ml') volumeL += item.rawExactQuantity / 1000;
  }
  return { weightKg, volumeL };
}

// Format WhatsApp message formatted with bold emojis and category grouping
export function formatWhatsAppGroceryMessage(
  event: CateringEvent,
  calculatedItems: CalculatedIngredientItem[]
): string {
  const customerName = event.customer.fullName;

  let msg = `🍽️ *CHEF-OS VERIFIED INGREDIENT LIST*\n`;
  msg += `*${event.eventName.toUpperCase()}*\n`;
  msg += `Namaste *${customerName} ji* 🙏\n`;
  msg += `Here is your consolidated grocery & mandi procurement list for your catering event:\n\n`;
  msg += `📅 *Event Dates:* ${event.startDate} to ${event.endDate}\n`;
  msg += `👥 *Total Guests:* ~${event.totalGuestCount} Pax\n`;
  msg += `📍 *Venue:* ${event.venueAddress}\n`;
  if (event.venueLandmark) {
    msg += `🚩 *Landmark:* ${event.venueLandmark}\n`;
  }
  msg += `-------------------------------------------\n\n`;

  const categoryHeaders: Record<string, string> = {
    produce_vegetables: '🥦 *FRESH MANDI PRODUCE (VEGETABLES)*',
    dairy_cold_storage: '🥛 *DAIRY & COLD STORAGE*',
    dry_groceries_grains: '🌾 *DRY GROCERY, GRAINS & NUTS*',
    spices_condiments: '🌶️ *SPICES & CONDIMENTS*',
    oils_fats: '🛢️ *GHEE & EDIBLE OILS*',
    packaging_gas: '📦 *PACKAGING & COOKING GAS*',
  };

  const grouped: Record<string, CalculatedIngredientItem[]> = {};
  for (const item of calculatedItems) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }

  for (const [cat, items] of Object.entries(grouped)) {
    msg += `${categoryHeaders[cat] || cat.toUpperCase()}\n`;
    for (const item of items) {
      msg += `• ${displayName(item)}: *${item.commercialPackDescription}*\n`;
    }
    msg += `\n`;
  }

  msg += `-------------------------------------------\n`;
  msg += `💡 *Chef's Procurement Note:*\n`;
  msg += `• Vegetables & Paneer must be procured fresh on morning of ${event.startDate} by 6:00 AM.\n`;
  msg += `• Dry groceries & ghee can be purchased in advance.\n`;
  msg += `\n_Generated automatically via CHEF-OS Platform_`;

  return msg;
}
