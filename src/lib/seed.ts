import { addDays } from "./date";
import { uid } from "./id";
import { Ad, AdSet, Campaign } from "./types";

export interface SeedResult {
  campaigns: Campaign[];
  adSets: AdSet[];
  ads: Ad[];
}

function platforms(fb: boolean, ig: boolean, msg = false, an = false) {
  return { facebook: fb, instagram: ig, messenger: msg, audienceNetwork: an };
}

export function createSeedData(now: string): SeedResult {
  const campaigns: Campaign[] = [];
  const adSets: AdSet[] = [];
  const ads: Ad[] = [];

  function makeCampaign(opts: {
    name: string;
    objective: Campaign["objective"];
    createdAgo: number;
    advantageBudget?: boolean;
    budget?: number;
    pausedAgo?: number; // if set, campaign was turned off this many days ago
  }): Campaign {
    const createdAt = addDays(now, -opts.createdAgo);
    const history: Campaign["statusHistory"] = [{ date: createdAt, status: "ACTIVE" }];
    let status: Campaign["status"] = "ACTIVE";
    if (opts.pausedAgo !== undefined) {
      const pausedAt = addDays(now, -opts.pausedAgo);
      history.push({ date: pausedAt, status: "PAUSED" });
      status = "PAUSED";
    }
    const c: Campaign = {
      id: uid("cmp"),
      name: opts.name,
      objective: opts.objective,
      buyingType: "AUCTION",
      status,
      statusHistory: history,
      advantageBudget: opts.advantageBudget ?? true,
      budgetType: "DAILY",
      budget: opts.budget ?? 50,
      specialAdCategories: [],
      createdAt,
      endDate: null,
      adSetIds: [],
    };
    campaigns.push(c);
    return c;
  }

  function makeAdSet(
    campaign: Campaign,
    opts: {
      name: string;
      createdAgo: number;
      budget?: number;
      ageMin?: number;
      ageMax?: number;
      genders?: AdSet["audience"]["genders"];
      interests?: string[];
      locations?: string[];
      placementType?: AdSet["placementType"];
      bidStrategy?: AdSet["bidStrategy"];
      platforms?: AdSet["platforms"];
    }
  ): AdSet {
    const createdAt = addDays(now, -opts.createdAgo);
    const metaDefaults = OBJECTIVE_DEFAULTS[campaign.objective];
    const as: AdSet = {
      id: uid("ads"),
      campaignId: campaign.id,
      name: opts.name,
      status: "ACTIVE",
      statusHistory: [{ date: createdAt, status: "ACTIVE" }],
      createdAt,
      endDate: null,
      performanceGoal: metaDefaults.performanceGoal,
      conversionLocation: metaDefaults.conversionLocation,
      budgetType: "DAILY",
      budget: opts.budget ?? 25,
      bidStrategy: opts.bidStrategy ?? "LOWEST_COST",
      audience: {
        locations: opts.locations ?? ["United States"],
        ageMin: opts.ageMin ?? 18,
        ageMax: opts.ageMax ?? 65,
        genders: opts.genders ?? "ALL",
        interests: opts.interests ?? [],
      },
      placementType: opts.placementType ?? "ADVANTAGE",
      platforms: opts.platforms ?? platforms(true, true, true, true),
      adIds: [],
    };
    adSets.push(as);
    campaign.adSetIds.push(as.id);
    return as;
  }

  function makeAd(
    adSet: AdSet,
    opts: {
      name: string;
      createdAgo: number;
      format?: Ad["format"];
      pageName?: string;
      primaryText: string;
      headline: string;
      description?: string;
      cta?: Ad["creative"]["cta"];
      destinationUrl?: string;
      mediaColor: string;
      mediaLabel: string;
    }
  ): Ad {
    const createdAt = addDays(now, -opts.createdAgo);
    const ad: Ad = {
      id: uid("ad"),
      adSetId: adSet.id,
      name: opts.name,
      status: "ACTIVE",
      statusHistory: [{ date: createdAt, status: "ACTIVE" }],
      createdAt,
      format: opts.format ?? "SINGLE_IMAGE",
      pageName: opts.pageName ?? "Northside Supply Co.",
      creative: {
        primaryText: opts.primaryText,
        headline: opts.headline,
        description: opts.description ?? "",
        cta: opts.cta ?? "SHOP_NOW",
        destinationUrl: opts.destinationUrl ?? "https://example.com",
        mediaColor: opts.mediaColor,
        mediaLabel: opts.mediaLabel,
      },
    };
    ads.push(ad);
    adSet.adIds.push(ad.id);
    return ad;
  }

  // 1. Sales campaign - Advantage+ budget across two ad sets
  const sales = makeCampaign({
    name: "Holiday Sale – Sitewide 25% Off",
    objective: "SALES",
    createdAgo: 21,
    advantageBudget: true,
    budget: 80,
  });
  const salesAs1 = makeAdSet(sales, {
    name: "Advantage+ Audience – Warm",
    createdAgo: 21,
    interests: ["Online shopping", "Fashion"],
    bidStrategy: "LOWEST_COST",
  });
  const salesAs2 = makeAdSet(sales, {
    name: "Retargeting – Cart Abandoners",
    createdAgo: 18,
    placementType: "MANUAL",
    platforms: platforms(true, true, false, false),
  });
  makeAd(salesAs1, {
    name: "Carousel – Bestsellers",
    createdAgo: 21,
    format: "CAROUSEL",
    primaryText: "Our biggest sale of the year is here. 25% off sitewide, today only.",
    headline: "Shop the Holiday Sale",
    description: "Free shipping on orders over $50",
    mediaColor: "#F56040",
    mediaLabel: "Product grid",
  });
  makeAd(salesAs1, {
    name: "Image – Lifestyle",
    createdAgo: 17,
    primaryText: "Treat yourself (or someone else). 25% off ends soon.",
    headline: "25% Off Sitewide",
    mediaColor: "#FBBF24",
    mediaLabel: "Lifestyle photo",
  });
  makeAd(salesAs2, {
    name: "Video – Cart Reminder",
    createdAgo: 18,
    format: "SINGLE_VIDEO",
    primaryText: "Still thinking it over? Your cart is waiting — and so is 25% off.",
    headline: "Complete Your Order",
    cta: "SHOP_NOW",
    mediaColor: "#EF4444",
    mediaLabel: "Product video",
  });

  // 2. Leads campaign
  const leads = makeCampaign({
    name: "Spring Lead Gen – Fitness App",
    objective: "LEADS",
    createdAgo: 14,
    advantageBudget: false,
  });
  const leadsAs = makeAdSet(leads, {
    name: "US 25–45 – Fitness Interests",
    createdAgo: 14,
    budget: 35,
    ageMin: 25,
    ageMax: 45,
    interests: ["Fitness and wellness", "Running", "Gyms"],
  });
  makeAd(leadsAs, {
    name: "Form – Free Trial",
    createdAgo: 14,
    primaryText: "Get a personalized workout plan in under 2 minutes. Free 14-day trial.",
    headline: "Start Your Free Trial",
    cta: "SIGN_UP",
    pageName: "PulseFit",
    mediaColor: "#16A34A",
    mediaLabel: "App screenshot",
  });
  makeAd(leadsAs, {
    name: "Carousel – Program Options",
    createdAgo: 12,
    format: "CAROUSEL",
    primaryText: "Strength, cardio, or recovery — pick your path and we'll build the plan.",
    headline: "Find Your Program",
    cta: "SIGN_UP",
    pageName: "PulseFit",
    mediaColor: "#22C55E",
    mediaLabel: "Program cards",
  });

  // 3. Awareness campaign - currently paused
  const awareness = makeCampaign({
    name: "Brand Awareness – New Logo Launch",
    objective: "AWARENESS",
    createdAgo: 10,
    pausedAgo: 2,
    advantageBudget: true,
    budget: 40,
  });
  const awarenessAs = makeAdSet(awareness, {
    name: "Broad – 18–65 All Genders",
    createdAgo: 10,
  });
  makeAd(awarenessAs, {
    name: "Video – Brand Story",
    createdAgo: 10,
    format: "SINGLE_VIDEO",
    primaryText: "New look, same mission. Meet the new Northside.",
    headline: "Introducing Our New Look",
    cta: "LEARN_MORE",
    mediaColor: "#6366F1",
    mediaLabel: "Brand video",
  });

  // 4. Traffic campaign with an A/B creative test
  const traffic = makeCampaign({
    name: "Website Traffic – Blog Push",
    objective: "TRAFFIC",
    createdAgo: 7,
    advantageBudget: false,
  });
  const trafficAs = makeAdSet(traffic, {
    name: "Lookalike 1% – Blog Readers",
    createdAgo: 7,
    budget: 20,
    interests: ["Home improvement", "DIY"],
  });
  makeAd(trafficAs, {
    name: "Image A – Headline 1",
    createdAgo: 7,
    primaryText: "5 small upgrades that make a big difference this season.",
    headline: "Read the Full Guide",
    cta: "LEARN_MORE",
    mediaColor: "#0EA5E9",
    mediaLabel: "Blog cover A",
  });
  makeAd(trafficAs, {
    name: "Image B – Headline 2",
    createdAgo: 7,
    primaryText: "Our readers' favorite upgrades, ranked.",
    headline: "See the Ranking",
    cta: "LEARN_MORE",
    mediaColor: "#38BDF8",
    mediaLabel: "Blog cover B",
  });

  // 5. App promotion
  const app = makeCampaign({
    name: "App Installs – Game Launch",
    objective: "APP_PROMOTION",
    createdAgo: 5,
    advantageBudget: true,
    budget: 60,
  });
  const appAs = makeAdSet(app, {
    name: "Advantage+ Placements – Android & iOS",
    createdAgo: 5,
  });
  makeAd(appAs, {
    name: "Video – Gameplay Trailer",
    createdAgo: 5,
    format: "SINGLE_VIDEO",
    primaryText: "Out now: the puzzle game everyone's talking about.",
    headline: "Play Puzzle Quest Free",
    cta: "DOWNLOAD",
    pageName: "Puzzle Quest",
    mediaColor: "#A855F7",
    mediaLabel: "Gameplay video",
  });

  // 6. Engagement - recently launched, still in learning
  const engagement = makeCampaign({
    name: "Engagement – Reels Boost",
    objective: "ENGAGEMENT",
    createdAgo: 2,
    advantageBudget: false,
  });
  const engagementAs = makeAdSet(engagement, {
    name: "Reels – Current Followers Lookalike",
    createdAgo: 2,
    budget: 18,
    placementType: "MANUAL",
    platforms: platforms(false, true, false, false),
  });
  makeAd(engagementAs, {
    name: "Reel – Behind the Scenes",
    createdAgo: 2,
    format: "SINGLE_VIDEO",
    primaryText: "A look at how it's made — straight from the workshop.",
    headline: "Watch Now",
    cta: "LEARN_MORE",
    mediaColor: "#EC4899",
    mediaLabel: "Behind-the-scenes reel",
  });

  // 7. Freshly created, paused draft-like campaign so students see a "just launched" state
  const draft = makeCampaign({
    name: "New Product Teaser – Draft",
    objective: "TRAFFIC",
    createdAgo: 0,
    advantageBudget: false,
  });
  draft.status = "PAUSED";
  draft.statusHistory = [{ date: draft.createdAt, status: "PAUSED" }];
  const draftAs = makeAdSet(draft, {
    name: "Warm Audience – Past Visitors",
    createdAgo: 0,
    budget: 15,
  });
  draftAs.status = "PAUSED";
  draftAs.statusHistory = [{ date: draftAs.createdAt, status: "PAUSED" }];
  const draftAd = makeAd(draftAs, {
    name: "Teaser Image",
    createdAgo: 0,
    primaryText: "Something new is coming. Be the first to know.",
    headline: "Coming Soon",
    cta: "LEARN_MORE",
    mediaColor: "#64748B",
    mediaLabel: "Teaser graphic",
  });
  draftAd.status = "PAUSED";
  draftAd.statusHistory = [{ date: draftAd.createdAt, status: "PAUSED" }];

  return { campaigns, adSets, ads };
}

const OBJECTIVE_DEFAULTS: Record<Campaign["objective"], { performanceGoal: string; conversionLocation: string }> = {
  AWARENESS: { performanceGoal: "Maximize reach of ads", conversionLocation: "N/A" },
  TRAFFIC: { performanceGoal: "Maximize link clicks", conversionLocation: "Website" },
  ENGAGEMENT: { performanceGoal: "Maximize engagement", conversionLocation: "On your post" },
  LEADS: { performanceGoal: "Maximize number of leads", conversionLocation: "Instant Forms" },
  APP_PROMOTION: { performanceGoal: "Maximize app installs", conversionLocation: "App" },
  SALES: { performanceGoal: "Maximize number of conversions", conversionLocation: "Website" },
};
