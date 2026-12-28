import { NewCampaignDraft } from "./store";
import { Objective } from "./types";

const MEDIA_COLORS = ["#1877f2", "#F56040", "#16A34A", "#A855F7", "#EF4444", "#0EA5E9", "#F59E0B"];

export function defaultDraft(objective: Objective = "SALES"): NewCampaignDraft {
  return {
    campaignName: "",
    objective,
    advantageBudget: true,
    budgetType: "DAILY",
    budget: 25,

    adSetName: "",
    ageMin: 18,
    ageMax: 65,
    genders: "ALL",
    locations: ["United States"],
    interests: [],
    placementType: "ADVANTAGE",
    platforms: { facebook: true, instagram: true, messenger: true, audienceNetwork: true },
    adSetBudget: 25,

    adName: "",
    pageName: "",
    primaryText: "",
    headline: "",
    description: "",
    cta: "SHOP_NOW",
    destinationUrl: "https://",
    mediaColor: MEDIA_COLORS[Math.floor(Math.random() * MEDIA_COLORS.length)],
    mediaLabel: "Product photo",
    format: "SINGLE_IMAGE",
  };
}
