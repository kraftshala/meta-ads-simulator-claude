import { rangeFor } from "./rng";

export type LocationType = "Country" | "Region" | "City";

export interface LocationOption {
  name: string;
  type: LocationType;
  /** Shown as breadcrumb context for cities, matching Ads Manager's suggestion list. */
  context?: string;
}

// A curated slice of Ads Manager's real location picker — enough countries
// and major cities for students to practice realistic audience building,
// not the full worldwide gazetteer.
export const LOCATION_SUGGESTIONS: LocationOption[] = [
  { name: "United States", type: "Country" },
  { name: "United Kingdom", type: "Country" },
  { name: "United Arab Emirates", type: "Country" },
  { name: "India", type: "Country" },
  { name: "Canada", type: "Country" },
  { name: "Australia", type: "Country" },
  { name: "Germany", type: "Country" },
  { name: "France", type: "Country" },
  { name: "Brazil", type: "Country" },
  { name: "Mexico", type: "Country" },
  { name: "Japan", type: "Country" },
  { name: "Singapore", type: "Country" },
  { name: "South Africa", type: "Country" },
  { name: "Indonesia", type: "Country" },
  { name: "Philippines", type: "Country" },
  { name: "Nigeria", type: "Country" },
  { name: "Spain", type: "Country" },
  { name: "Italy", type: "Country" },
  { name: "Netherlands", type: "Country" },
  { name: "New Zealand", type: "Country" },
  { name: "New York, United States", type: "City", context: "New York, United States" },
  { name: "Los Angeles, United States", type: "City", context: "Los Angeles, United States" },
  { name: "London, United Kingdom", type: "City", context: "London, England, United Kingdom" },
  { name: "Mumbai, India", type: "City", context: "Mumbai, Maharashtra, India" },
  { name: "Delhi, India", type: "City", context: "Delhi, India" },
  { name: "Bangalore, India", type: "City", context: "Bangalore, Karnataka, India" },
  { name: "Dubai, United Arab Emirates", type: "City", context: "Dubai, United Arab Emirates" },
  { name: "Toronto, Canada", type: "City", context: "Toronto, Ontario, Canada" },
  { name: "Sydney, Australia", type: "City", context: "Sydney, New South Wales, Australia" },
  { name: "Singapore, Singapore", type: "City", context: "Singapore" },
];

export function searchLocations(query: string, exclude: string[]): LocationOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return LOCATION_SUGGESTIONS.filter(
    (loc) => loc.name.toLowerCase().includes(q) && !exclude.includes(loc.name)
  ).slice(0, 8);
}

export function estimateLocationReach(name: string): string {
  const low = Math.round(rangeFor(200_000, 90_000_000, "loc", name) / 1000) * 1000;
  const high = Math.round((low * (1.1 + rangeFor(0, 0.3, "loc-spread", name))) / 1000) * 1000;
  const fmt = (n: number) => n.toLocaleString("en-US");
  return `${fmt(low)} - ${fmt(high)}`;
}

export interface InterestOption {
  name: string;
  category: string;
  /** Matches Meta's "(matched keyword)" annotation in the suggestion list. */
  matchHint?: string;
}

// A curated slice of Meta's detailed-targeting interest taxonomy, grouped the
// same way Ads Manager's "Browse" panel groups them.
export const INTEREST_SUGGESTIONS: InterestOption[] = [
  { name: "Physical fitness", category: "Fitness and wellness" },
  { name: "Yoga", category: "Fitness and wellness" },
  { name: "Running", category: "Fitness and wellness" },
  { name: "Weight training", category: "Fitness and wellness" },
  { name: "Online shopping", category: "Shopping and fashion" },
  { name: "Fashion", category: "Shopping and fashion" },
  { name: "Luxury goods", category: "Shopping and fashion" },
  { name: "Coupons", category: "Shopping and fashion" },
  { name: "Small business", category: "Business and industry" },
  { name: "Entrepreneurship", category: "Business and industry" },
  { name: "Digital marketing", category: "Business and industry" },
  { name: "Investment", category: "Business and industry" },
  { name: "Smartphones", category: "Technology" },
  { name: "Computers", category: "Technology" },
  { name: "Video games", category: "Technology" },
  { name: "Artificial intelligence", category: "Technology" },
  { name: "Cooking", category: "Food and drink" },
  { name: "Restaurants", category: "Food and drink" },
  { name: "Coffee", category: "Food and drink" },
  { name: "Vegetarianism", category: "Food and drink" },
  { name: "Movies", category: "Entertainment" },
  { name: "Music", category: "Entertainment" },
  { name: "Streaming services", category: "Entertainment" },
  { name: "Reading", category: "Entertainment" },
  { name: "Travel", category: "Travel, places and events" },
  { name: "Backpacking", category: "Travel, places and events" },
  { name: "Beaches", category: "Travel, places and events" },
  { name: "Parenting", category: "Family and relationships" },
  { name: "Pet owners (dogs)", category: "Family and relationships" },
  { name: "Weddings", category: "Family and relationships" },
  { name: "Home improvement", category: "Hobbies and activities" },
  { name: "Gardening", category: "Hobbies and activities" },
  { name: "Photography", category: "Hobbies and activities" },
];

export function searchInterests(query: string, exclude: string[]): InterestOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return INTEREST_SUGGESTIONS.filter(
    (i) => i.name.toLowerCase().includes(q) && !exclude.includes(i.name)
  )
    .map((i) => ({ ...i, matchHint: q }))
    .slice(0, 8);
}

export function estimateInterestSize(name: string): string {
  const low = Math.round(rangeFor(500_000, 150_000_000, "interest", name) / 1000) * 1000;
  const high = Math.round((low * (1.05 + rangeFor(0, 0.25, "interest-spread", name))) / 1000) * 1000;
  const fmt = (n: number) => n.toLocaleString("en-US");
  return `${fmt(low)} - ${fmt(high)}`;
}

export function interestCategory(name: string): string | undefined {
  return INTEREST_SUGGESTIONS.find((i) => i.name === name)?.category;
}
