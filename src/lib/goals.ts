import { DestinationType, Objective } from "./types";

/** Conversion location options offered per objective, matching Ads Manager's own grouping. */
export const CONVERSION_LOCATIONS: Record<Objective, string[]> = {
  AWARENESS: ["On your ad"],
  TRAFFIC: ["Website", "App", "Messaging apps", "Calls"],
  ENGAGEMENT: ["On your post", "Website", "Messaging apps", "Calls"],
  LEADS: ["Instant Forms", "Website", "Messaging apps", "Calls"],
  APP_PROMOTION: ["App"],
  SALES: ["Website", "App", "Website and app"],
};

/** Performance goal options, keyed by objective then conversion location. */
export const PERFORMANCE_GOALS: Record<Objective, Record<string, string[]>> = {
  AWARENESS: {
    "On your ad": ["Maximize reach of ads", "Maximize ad recall lift", "Maximize impressions of ads"],
  },
  TRAFFIC: {
    Website: [
      "Maximize number of landing page views",
      "Maximize number of link clicks",
      "Maximize number of daily unique reach",
    ],
    App: ["Maximize number of link clicks"],
    "Messaging apps": ["Maximize number of conversations"],
    Calls: ["Maximize number of calls"],
  },
  ENGAGEMENT: {
    "On your post": [
      "Maximize number of post engagements",
      "Maximize number of video plays",
      "Maximize number of page likes",
    ],
    Website: ["Maximize number of conversions"],
    "Messaging apps": ["Maximize number of conversations"],
    Calls: ["Maximize number of calls"],
  },
  LEADS: {
    "Instant Forms": ["Maximize number of leads", "Maximize conversion value of leads"],
    Website: ["Maximize number of conversions"],
    "Messaging apps": ["Maximize number of conversations"],
    Calls: ["Maximize number of calls"],
  },
  APP_PROMOTION: {
    App: ["Maximize number of app installs", "Maximize number of app events", "Maximize value of app events"],
  },
  SALES: {
    Website: ["Maximize number of conversions", "Maximize conversion value", "Highest volume"],
    App: ["Maximize number of app events", "Maximize value of app events"],
    "Website and app": ["Maximize number of conversions"],
  },
};

export function defaultConversionLocation(objective: Objective): string {
  return CONVERSION_LOCATIONS[objective][0];
}

export function defaultPerformanceGoal(objective: Objective, conversionLocation: string): string {
  const goals = PERFORMANCE_GOALS[objective][conversionLocation] ?? PERFORMANCE_GOALS[objective][defaultConversionLocation(objective)];
  return goals[0];
}

export type SpecialAdCategory = "HOUSING" | "EMPLOYMENT" | "CREDIT" | "SOCIAL_ISSUES";

export const SPECIAL_AD_CATEGORY_LABELS: Record<SpecialAdCategory, string> = {
  HOUSING: "Housing",
  EMPLOYMENT: "Employment",
  CREDIT: "Credit",
  SOCIAL_ISSUES: "Social issues, elections or politics",
};

export const PLACEMENT_TYPES = ["Feeds", "Stories", "Reels", "In-stream ads", "Search results", "Messages"] as const;
export type PlacementTypeOption = (typeof PLACEMENT_TYPES)[number];

export const DEVICE_OPTIONS = ["ALL", "MOBILE", "DESKTOP"] as const;
export type DeviceOption = (typeof DEVICE_OPTIONS)[number];

export const DEVICE_LABELS: Record<DeviceOption, string> = {
  ALL: "All devices",
  MOBILE: "Mobile only",
  DESKTOP: "Desktop only",
};

export const DESTINATION_LABELS: Record<DestinationType, string> = {
  WEBSITE: "Website",
  SHOP: "Shop",
  APP: "App",
  CALL: "Phone number",
  MESSENGER: "Messenger",
};
