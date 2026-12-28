import { DestinationType, Objective } from "./types";

/**
 * Conversion location options per objective, verified against the real Ads
 * Manager create-campaign flow (one draft campaign per objective). The first
 * entry in each list is the one Meta pre-selects by default.
 */
export const CONVERSION_LOCATIONS: Record<Objective, string[]> = {
  AWARENESS: ["On your ad"],
  TRAFFIC: [
    "Website",
    "Instagram live video",
    "App",
    "Message destinations",
    "Instagram or Facebook",
    "Calls",
    "Website and calls",
  ],
  ENGAGEMENT: [
    "On your ad",
    "Message destinations",
    "Instagram live video",
    "Website",
    "App",
    "Calls",
    "Instagram or Facebook",
  ],
  LEADS: [
    "Website and instant forms",
    "Website and calls",
    "Instant forms and Messenger",
    "Instant forms",
    "Website",
    "Instagram live video",
    "Message destinations",
    "Calls",
    "App",
  ],
  APP_PROMOTION: ["App"],
  SALES: [
    "Website",
    "Website and app",
    "Website and in-store",
    "Website, app and in-store",
    "Website and calls",
    "App",
    "Instagram live video",
    "Message destinations",
    "Calls",
  ],
};

export interface PerformanceGoalGroup {
  label: string;
  goals: string[];
}

/**
 * Performance goal options per objective, grouped exactly as Meta groups
 * them in its own dropdown (e.g. Awareness really does show 5: 3 "Awareness
 * goals" + 2 "Video view goals"). Captured directly from the ad-set step of
 * the real Create Campaign flow for each objective's default conversion
 * location — Meta varies the exact list slightly by conversion location,
 * which this simplifies to one accurate list per objective.
 */
export const PERFORMANCE_GOAL_GROUPS: Record<Objective, PerformanceGoalGroup[]> = {
  AWARENESS: [
    {
      label: "Awareness goals",
      goals: ["Maximize reach of ads", "Maximize number of impressions", "Maximize ad recall lift"],
    },
    {
      label: "Video view goals",
      goals: ["Maximize ThruPlay views", "Maximize 2-second continuous video plays"],
    },
  ],
  TRAFFIC: [
    {
      label: "Traffic goals",
      goals: ["Maximize number of landing page views", "Maximize number of link clicks"],
    },
    {
      label: "Other goals",
      goals: ["Maximize daily unique reach", "Maximize number of impressions"],
    },
  ],
  ENGAGEMENT: [
    {
      label: "Engagement goals",
      goals: ["Maximize interactions", "Maximize ThruPlay views", "Maximize 2-second continuous video plays"],
    },
    {
      label: "Other goals",
      goals: ["Maximize number of event responses", "Maximize number of reminders set"],
    },
  ],
  LEADS: [
    {
      label: "Lead goals",
      goals: ["Maximize number of leads", "Maximize number of qualified leads"],
    },
  ],
  APP_PROMOTION: [
    {
      label: "App goals",
      goals: ["Maximize number of app installs", "Maximize number of app events", "Maximize value of app events"],
    },
  ],
  SALES: [
    {
      label: "Conversion goals",
      goals: ["Maximize number of conversions", "Maximize value of conversions"],
    },
    {
      label: "Other goals",
      goals: [
        "Maximize number of landing page views",
        "Maximize number of link clicks",
        "Maximize daily unique reach",
        "Maximize number of impressions",
      ],
    },
  ],
};

/** Helper text shown under the Performance goal dropdown, matching Meta's own copy. */
export const PERFORMANCE_GOAL_DESCRIPTIONS: Record<string, string> = {
  "Maximize reach of ads": "Reach as many people as possible.",
  "Maximize number of impressions": "Reach people as many times as possible.",
  "Maximize ad recall lift": "Reach people who are likely to remember seeing them.",
  "Maximize ThruPlay views":
    "We'll try to show your video ads to people who will watch the entire video when it's shorter than 15 seconds. For longer videos, we'll try to show it to people who are likely to watch at least 15 seconds.",
  "Maximize 2-second continuous video plays":
    "We'll try to show your video ads to people who are likely to watch 2 continuous seconds or more.",
  "Maximize number of landing page views": "Reach the people most likely to click your ad and go to your website or app.",
  "Maximize number of link clicks": "Reach the people most likely to click on them.",
  "Maximize daily unique reach": "Reach people up to once per day.",
  "Maximize interactions": "Reach the people most likely to like and react, comment, or share your post.",
  "Maximize number of event responses": "Reach the people most likely to respond to your event.",
  "Maximize number of reminders set": "Reach the people most likely to set a reminder for your ad.",
  "Maximize number of leads": "Reach the people most likely to share their contact information with you.",
  "Maximize number of qualified leads": "Reach the people most likely to convert after sharing their contact information with you.",
  "Maximize number of app installs": "Get as many people as possible to install your app.",
  "Maximize number of app events": "Reach the people most likely to take a specific action in your app.",
  "Maximize value of app events": "Reach the people most likely to generate higher in-app value for your business.",
  "Maximize number of conversions": "We'll try to show ads to the people most likely to take a specific action on your website.",
  "Maximize value of conversions": "We'll try to show ads to the people most likely to generate higher value for your business.",
};

export function flattenGoals(objective: Objective): string[] {
  return PERFORMANCE_GOAL_GROUPS[objective].flatMap((g) => g.goals);
}

export function defaultConversionLocation(objective: Objective): string {
  return CONVERSION_LOCATIONS[objective][0];
}

export function defaultPerformanceGoal(objective: Objective): string {
  return flattenGoals(objective)[0];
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

export const APP_STORE_OPTIONS = ["GOOGLE_PLAY", "APP_STORE"] as const;
export type AppStoreOption = (typeof APP_STORE_OPTIONS)[number];

export const APP_STORE_LABELS: Record<AppStoreOption, string> = {
  GOOGLE_PLAY: "Google Play Store",
  APP_STORE: "Apple App Store",
};
