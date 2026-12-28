import { NewCampaignDraft } from "./store";
import { defaultConversionLocation, defaultPerformanceGoal } from "./goals";
import { Objective } from "./types";

const MEDIA_COLORS = ["#1877f2", "#F56040", "#16A34A", "#A855F7", "#EF4444", "#0EA5E9", "#F59E0B"];

export function defaultDraft(objective: Objective = "SALES", today: string): NewCampaignDraft {
  const conversionLocation = defaultConversionLocation(objective);
  return {
    campaignName: "",
    objective,
    specialAdCategories: [],
    advantageBudget: true,
    budgetType: "DAILY",
    budget: 25,

    adSetName: "",
    conversionLocation,
    performanceGoal: defaultPerformanceGoal(objective),
    startDate: today,
    runContinuously: true,
    endDate: null,
    bidStrategy: "LOWEST_COST",
    bidAmount: null,
    advantageAudience: true,
    ageMin: 18,
    ageMax: 65,
    genders: "ALL",
    locations: ["United States"],
    languages: [],
    interests: [],
    excludedInterests: [],
    placementType: "ADVANTAGE",
    platforms: { facebook: true, instagram: true, messenger: true, audienceNetwork: true },
    devices: "ALL",
    placementTypes: ["Feeds", "Stories", "Reels", "In-stream ads", "Search results"],
    appStore: "GOOGLE_PLAY",
    appName: "",
    adSetBudget: 25,

    adName: "",
    pageName: "",
    instagramAccount: "",
    primaryText: "",
    headline: "",
    description: "",
    cta: "SHOP_NOW",
    destinationType: "WEBSITE",
    destinationUrl: "https://",
    displayLink: "",
    mediaColor: MEDIA_COLORS[Math.floor(Math.random() * MEDIA_COLORS.length)],
    mediaLabel: "Product photo",
    format: "SINGLE_IMAGE",
  };
}
