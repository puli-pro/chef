// Types matching PRD & Backend Architecture specifications

export type BookingPhase = 'vacant' | 'in_talks' | 'finalized' | 'completed' | 'cancelled';
export type ServiceMode = 'buffet_self_service' | 'plated_thali' | 'live_food_counters';
export type MealSessionType = 'breakfast' | 'lunch' | 'high_tea_snacks' | 'dinner' | 'midnight_counter';

export type CourseCategory =
  | 'welcome_drink'
  | 'tiffin'
  | 'appetizer'
  | 'main_curry'
  | 'dal_lentils'
  | 'rice_biryani'
  | 'bread_roti'
  | 'dessert_mithai'
  | 'condiment';

export type DietaryType = 'pure_veg' | 'non_veg' | 'jain';

export type IngredientCategory =
  | 'produce_vegetables'
  | 'dairy_cold_storage'
  | 'dry_groceries_grains'
  | 'spices_condiments'
  | 'oils_fats'
  | 'packaging_gas';

export type UnitType =
  | 'kg'
  | 'g'
  | 'liter'
  | 'ml'
  | 'piece'
  | 'bunch'
  | 'packet'
  | 'tin_15l'
  | 'sack_25kg'
  | 'sack_50kg'
  | 'cylinder_19kg';

export interface Ingredient {
  id: string;
  name: string;
  vernacularNames: Record<string, string>; // { hi: 'पनीर', te: 'పనీర్', gu: 'પનીર' }
  category: IngredientCategory;
  standardUnit: UnitType;
  commercialPackSize: number;
  commercialPackType: UnitType;
  yieldFactor: number;
  wastagePercentage: number;
  defaultCostPerUnit: number;
}

export interface DishIngredient {
  ingredientId: string;
  baseQuantity: number; // for baseServingBenchmark guests (e.g. 100 pax)
  unit: UnitType;
}

export interface Dish {
  id: string;
  name: string;
  vernacularName?: string;
  courseCategory: CourseCategory;
  dietaryType: DietaryType;
  baseServingBenchmark: number;
  ratePerGuest?: number; // per pax wedding pricing
  ingredients: DishIngredient[];
  description?: string;
  photo?: string;
  photoPos?: string;
  photoZoom?: number;
  icon?: string;
  leafPlacement?:
    | 'top_left'
    | 'top_center'
    | 'top_right'
    | 'center'
    | 'bottom_left'
    | 'bottom_right'
    | 'bottom_center'
    | 'top_far_left'
    | 'side';
  dishGraphic?: {
    type: 'heap' | 'curry' | 'bread' | 'sweet' | 'crisp' | 'chutney' | 'drizzle' | 'katori';
    color: string;
    garnish?: string;
  };
}

export interface MealSession {
  id: string;
  date: string; // YYYY-MM-DD
  sessionType: MealSessionType;
  label: string; // "Day 1 Dinner", "Day 2 Lunch"
  expectedAdults: number;
  expectedChildren: number;
  selectedDishIds: string[];
}

export interface Customer {
  id: string;
  fullName: string;
  phoneNumber: string;
  alternatePhone?: string;
  preferredLanguages: string[]; // ['hi', 'gu', 'en']
}

export interface CateringEvent {
  id: string;
  eventName: string;
  customerId: string;
  customer: Customer;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  bookingPhase: BookingPhase;
  totalGuestCount: number;
  venueAddress: string;
  venueLandmark: string;
  macroRouteCorridor?: string;
  bypassTown?: string;
  serviceMode: ServiceMode;
  sessions: MealSession[];
  safetyBufferPercentage: number;
  createdAt: string;
}

export interface CalculatedIngredientItem {
  ingredientId: string;
  name: string;
  vernacularName: string;
  category: IngredientCategory;
  rawExactQuantity: number;
  roundedCommercialQuantity: number;
  unit: UnitType;
  commercialPackDescription: string;
  estimatedCost: number;
}
