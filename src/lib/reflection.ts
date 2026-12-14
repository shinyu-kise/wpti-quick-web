import type { Language } from "./types.ts";

export const BURDENS = ["none", "some", "high", "not_applicable", "unsure", "skipped"] as const;
export const REFRESHMENTS = ["refreshed", "not_refreshed", "no_activity", "unsure", "skipped"] as const;
export type Burden = (typeof BURDENS)[number] | null;
export type Refreshment = (typeof REFRESHMENTS)[number] | null;
export type SuggestionId = "rest" | "share" | "keep" | "routine" | "adapt" | "alternative" | "purpose" | "explore" | "opportunity";

export const suggestions: Record<Language, Record<SuggestionId, string>> = {
  ja: {
    rest: "休む時間をつくる方法を考える",
    share: "負担を分担できることを考える",
    keep: "今の気分転換を無理なく続ける",
    routine: "今の活動を続けやすい場面を考える",
    adapt: "活動の場所ややり方を変えてみる",
    alternative: "別の活動を探してみる",
    purpose: "大切な目的のために今の活動を続ける",
    explore: "気になる活動を一つ探してみる",
    opportunity: "試せそうな場面を考える"
  },
  en: {
    rest: "Consider how to make time to rest",
    share: "Consider tasks I could share with someone",
    keep: "Keep doing what refreshes me at a pace that suits me",
    routine: "Think about when it would be easy to keep up my activity",
    adapt: "Try a different setting or way of doing the activity",
    alternative: "Look for another activity",
    purpose: "Continue my activity for a purpose that matters to me",
    explore: "Explore an activity that interests me",
    opportunity: "Think about when I could give it a try"
  }
};

type ActivityAnswer = Exclude<Refreshment, "unsure" | "skipped" | null>;
const activityIdeas: Record<ActivityAnswer, SuggestionId[]> = {
  refreshed: ["keep", "routine"],
  not_refreshed: ["adapt", "alternative", "purpose"],
  no_activity: ["explore", "opportunity"]
};

const feedback = {
  ja: {
    none: "仕事や家事などで、体の負担はほとんど感じなかったのですね。",
    some: "仕事や家事などで体の負担を少し感じたのですね。",
    someWithActivity: "仕事や家事などで体の負担を少し感じ、",
    high: "仕事や家事などで体の負担をかなり感じたのですね。",
    highWithActivity: "仕事や家事などで体の負担をかなり感じ、",
    refreshed: "自由な時間の活動が気分転換になったのですね。",
    not_refreshed: "自由な時間の活動は、あまり気分転換にはならなかったのですね。",
    no_activity: "自由な時間に体を動かすことはなかったのですね。",
    open: "気になることだけ振り返れます。今は決めずに終えることもできます。"
  },
  en: {
    none: "You felt little or no physical strain from daily tasks.",
    some: "Daily tasks felt somewhat physically demanding.",
    someWithActivity: "Daily tasks felt somewhat physically demanding. ",
    high: "Daily tasks felt very physically demanding.",
    highWithActivity: "Daily tasks felt very physically demanding. ",
    refreshed: "Being active in your free time helped you feel refreshed.",
    not_refreshed: "Being active in your free time did little to help you feel refreshed.",
    no_activity: "You did not do any of these activities in your free time this week.",
    open: "Reflect on whatever matters to you. You can finish without deciding anything now."
  }
};

// Only the two optional responses can affect these prompts. Free entry and
// closing without a choice are always available separately from these ideas.
export function reflect(burden: Burden, refreshment: Refreshment, language: Language): { summary: string; ideas: SuggestionId[] } {
  if (burden === null && refreshment === null) return { summary: "", ideas: [] };
  const copy = feedback[language];
  const activity = refreshment === "unsure" || refreshment === "skipped" ? null : refreshment;

  if (burden === "high" || burden === "some") {
    if (!activity) return { summary: copy[burden], ideas: ["rest", "share"] };
    const first = activityIdeas[activity][0];
    const summary = copy[`${burden}WithActivity`] + copy[activity];
    return { summary, ideas: burden === "high" ? ["rest", "share", first] : [first, "rest", "share"] };
  }

  if (activity) return { summary: copy[activity], ideas: [...activityIdeas[activity]] };
  return { summary: burden === "none" ? copy.none : copy.open, ideas: [] };
}
