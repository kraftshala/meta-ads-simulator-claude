export type Objective =
  | "AWARENESS"
  | "TRAFFIC"
  | "ENGAGEMENT"
  | "LEADS"
  | "APP_PROMOTION"
  | "SALES";

export type EntityStatus = "ACTIVE" | "PAUSED";

export type BudgetType = "DAILY" | "LIFETIME";

export type BidStrategy = "LOWEST_COST" | "COST_CAP" | "BID_CAP";

export type PlacementType = "ADVANTAGE" | "MANUAL";

export type AdFormat = "SINGLE_IMAGE" | "SINGLE_VIDEO" | "CAROUSEL";

export type CallToAction =
  | "SHOP_NOW"
  | "LEARN_MORE"
  | "SIGN_UP"
  | "DOWNLOAD"
  | "BOOK_NOW"
  | "CONTACT_US"
  | "SEND_MESSAGE"
  | "SUBSCRIBE"
  | "GET_QUOTE";

export interface StatusEvent {
  date: string; // YYYY-MM-DD, simulated date the change took effect
  status: EntityStatus;
}

export interface Audience {
  locations: string[];
  ageMin: number;
  ageMax: number;
  genders: "ALL" | "MEN" | "WOMEN";
  interests: string[];
  excludedInterests: string[];
  languages: string[];
}

export interface Platforms {
  facebook: boolean;
  instagram: boolean;
  messenger: boolean;
  audienceNetwork: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  objective: Objective;
  buyingType: "AUCTION";
  status: EntityStatus;
  statusHistory: StatusEvent[];
  advantageBudget: boolean;
  budgetType: BudgetType;
  budget: number; // only meaningful if advantageBudget true
  specialAdCategories: string[];
  createdAt: string; // simulated date
  endDate: string | null;
  adSetIds: string[];
}

export interface AdSet {
  id: string;
  campaignId: string;
  name: string;
  status: EntityStatus;
  statusHistory: StatusEvent[];
  createdAt: string;
  performanceGoal: string;
  conversionLocation: string;
  budgetType: BudgetType;
  budget: number; // ignored if parent campaign.advantageBudget
  startDate: string;
  endDate: string | null;
  runContinuously: boolean;
  bidStrategy: BidStrategy;
  bidAmount: number | null; // used when bidStrategy is COST_CAP or BID_CAP
  advantageAudience: boolean;
  audience: Audience;
  placementType: PlacementType;
  platforms: Platforms;
  devices: "ALL" | "MOBILE" | "DESKTOP";
  placementTypes: string[];
  appStore: "GOOGLE_PLAY" | "APP_STORE" | null; // set when the campaign objective is App promotion
  appName: string;
  adIds: string[];
}

export type DestinationType = "WEBSITE" | "SHOP" | "APP" | "CALL" | "MESSENGER";

export interface Creative {
  primaryText: string;
  headline: string;
  description: string;
  cta: CallToAction;
  destinationType: DestinationType;
  destinationUrl: string;
  displayLink: string;
  mediaColor: string; // placeholder swatch color for creative preview
  mediaLabel: string;
}

export interface Ad {
  id: string;
  adSetId: string;
  name: string;
  status: EntityStatus;
  statusHistory: StatusEvent[];
  createdAt: string;
  format: AdFormat;
  pageName: string;
  instagramAccount: string;
  creative: Creative;
}

export interface DailyStats {
  date: string;
  impressions: number;
  reach: number;
  clicks: number;
  spend: number;
  results: number;
  frequency: number;
}

export interface AggregateStats {
  impressions: number;
  reach: number;
  clicks: number;
  spend: number;
  results: number;
}

export type EntityLevel = "campaigns" | "adsets" | "ads";

export const OBJECTIVE_META: Record<
  Objective,
  {
    label: string;
    resultLabel: string;
    icon: string;
    performanceGoal: string;
    conversionLocation: string;
    cpmRange: [number, number];
    ctrRange: [number, number];
    conversionRateRange: [number, number];
  }
> = {
  AWARENESS: {
    label: "Awareness",
    resultLabel: "Reach",
    icon: "📢",
    performanceGoal: "Maximize reach of ads",
    conversionLocation: "N/A",
    cpmRange: [4, 9],
    ctrRange: [0.004, 0.009],
    conversionRateRange: [1, 1],
  },
  TRAFFIC: {
    label: "Traffic",
    resultLabel: "Link Clicks",
    icon: "🧭",
    performanceGoal: "Maximize link clicks",
    conversionLocation: "Website",
    cpmRange: [5, 10],
    ctrRange: [0.012, 0.025],
    conversionRateRange: [0.85, 0.98],
  },
  ENGAGEMENT: {
    label: "Engagement",
    resultLabel: "Post Engagement",
    icon: "💬",
    performanceGoal: "Maximize engagement",
    conversionLocation: "On your post",
    cpmRange: [3, 7],
    ctrRange: [0.02, 0.045],
    conversionRateRange: [0.9, 1.1],
  },
  LEADS: {
    label: "Leads",
    resultLabel: "Leads",
    icon: "🧾",
    performanceGoal: "Maximize number of leads",
    conversionLocation: "Instant Forms",
    cpmRange: [9, 18],
    ctrRange: [0.01, 0.02],
    conversionRateRange: [0.05, 0.16],
  },
  APP_PROMOTION: {
    label: "App promotion",
    resultLabel: "App Installs",
    icon: "📱",
    performanceGoal: "Maximize app installs",
    conversionLocation: "App",
    cpmRange: [8, 15],
    ctrRange: [0.012, 0.022],
    conversionRateRange: [0.12, 0.28],
  },
  SALES: {
    label: "Sales",
    resultLabel: "Purchases",
    icon: "🛍️",
    performanceGoal: "Maximize number of conversions",
    conversionLocation: "Website",
    cpmRange: [10, 20],
    ctrRange: [0.008, 0.018],
    conversionRateRange: [0.02, 0.08],
  },
};

export const CTA_LABELS: Record<CallToAction, string> = {
  SHOP_NOW: "Shop Now",
  LEARN_MORE: "Learn More",
  SIGN_UP: "Sign Up",
  DOWNLOAD: "Download",
  BOOK_NOW: "Book Now",
  CONTACT_US: "Contact Us",
  SEND_MESSAGE: "Send Message",
  SUBSCRIBE: "Subscribe",
  GET_QUOTE: "Get Quote",
};
