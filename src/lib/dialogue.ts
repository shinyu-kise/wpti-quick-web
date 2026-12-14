import { calculateScores, isCompleteAnswerMap } from "./scoring.ts";
import type { AnswerMap, Language, OptionId, QuestionId } from "./types.ts";

import { reflect, suggestions } from "./reflection.ts";
import type { Burden, Refreshment, SuggestionId } from "./reflection.ts";
import { REFLECTION_VERSION } from "./versions.ts";

// These states belong to dialogue support, never to the Quick v1.0 instrument.
export type Nonresponse = "unsure" | "unable";
export type NonresponseMap = Partial<Record<QuestionId, Nonresponse>>;
export type ContextMode = "" | "notes" | "talk-only";
export const CONTEXT_FIELDS = ["period", "sitting", "demands", "healthMobility", "environment", "supports"] as const;
export type ContextField = (typeof CONTEXT_FIELDS)[number];
export type LifeContext = { mode: ContextMode } & Record<ContextField, string>;
export type PlanChoice = "" | "change" | "maintain" | "none";
export type ActionPlan = {
  choice: PlanChoice;
  domain: QuestionId | "other" | "";
  action: string;
  when: string;
  support: string;
  review: string;
};
export const emptyContext: LifeContext = { mode: "", period: "", sitting: "", demands: "", healthMobility: "", environment: "", supports: "" };
export const emptyPlan: ActionPlan = { choice: "", domain: "", action: "", when: "", support: "", review: "" };
type ContextReflection = {
  version: typeof REFLECTION_VERSION;
  expanded: boolean;
  burden: Burden;
  refreshment: Refreshment;
  selectedSuggestionId: SuggestionId | null;
  showReference: boolean;
};
const emptyReflection: ContextReflection = {
  version: REFLECTION_VERSION, expanded: false, burden: null, refreshment: null,
  selectedSuggestionId: null, showReference: false
};
export const MEMO_LIMIT = 500;
export type DialogueSession = {
  contextReflection: ContextReflection;
  answers: AnswerMap;
  nonresponses: NonresponseMap;
  context: LifeContext;
  contextReviewed: boolean;
  planNeedsReview: boolean;
  plan: ActionPlan;
  demo: boolean;
};

export function createSession(): DialogueSession {
  return { contextReflection: { ...emptyReflection }, answers: {}, nonresponses: {}, context: { ...emptyContext }, contextReviewed: false, planNeedsReview: false, plan: { ...emptyPlan }, demo: false };
}

export type DialogueAction =
  | { type: "answer"; questionId: QuestionId; optionId: OptionId }
  | { type: "nonresponse"; questionId: QuestionId; value: Nonresponse | "" }
  | { type: "contextMode"; mode: ContextMode }
  | { type: "contextField"; field: ContextField; value: string }
  | { type: "reviewContext" }
  | { type: "acknowledgePlanReview" }
  | { type: "planChoice"; choice: PlanChoice }
  | { type: "planDomain"; domain: ActionPlan["domain"] }
  | { type: "planField"; field: "action" | "when" | "support" | "review"; value: string }
  | { type: "writeMemo"; field?: "action" | "when" | "support" | "review"; value: string }
  | { type: "insertShortBout"; value: string }
  | { type: "startShortBout"; value: string }
  | { type: "noteShortBout"; value: string }
  | { type: "expandReflection"; expanded: boolean }
  | { type: "burden"; value: Burden }
  | { type: "refreshment"; value: Refreshment }
  | { type: "noteSuggestion"; id: SuggestionId; language: Language }
  | { type: "appendSuggestion"; id: SuggestionId; language: Language }
  | { type: "dismissReference" }
  | { type: "reset" }
  | { type: "example" };

function reviewFollowingSteps(session: DialogueSession): DialogueSession {
  return {
    ...session,
    contextReviewed: false,
    planNeedsReview: session.planNeedsReview || Object.values(session.plan).some(value => Boolean(value.trim()))
  };
}

// The memo and detailed context share a single editor. Protect even details
// entered without an action and any explicit decision to maintain or defer.
function canDraftSuggestion({ plan, context }: DialogueSession) {
  return ["", "change"].includes(plan.choice)
    && ![plan.action, plan.when, plan.support, plan.review, plan.domain].some(value => value.trim())
    && !CONTEXT_FIELDS.some(field => context[field].trim());
}

export function withSuggestion(note: string, idea: string) {
  return note.trim() ? `${note}\n${idea}` : idea;
}

// Keep written notes after a correction, but do not present the old plan as
// already reviewed against the new response.
export function dialogueReducer(session: DialogueSession, action: DialogueAction): DialogueSession {
  const reflection = session.contextReflection;
  switch (action.type) {
    case "expandReflection":
      return { ...session, contextReflection: { ...reflection, expanded: action.expanded } };
    case "burden":
    case "refreshment":
      return { ...session, contextReflection: { ...reflection, [action.type]: action.value } };
    case "noteSuggestion": {
      const { ideas } = reflect(reflection.burden, reflection.refreshment, action.language);
      if (!reflection.expanded || !ideas.includes(action.id)) return session;
      const draft = canDraftSuggestion(session);
      // Use the protected memo transition, never a mode or plan-choice reset.
      const next = draft
        ? dialogueReducer(session, { type: "noteShortBout", value: suggestions[action.language][action.id] })
        : session;
      return { ...next, contextReflection: { ...reflection, selectedSuggestionId: action.id, showReference: !draft } };
    }
    case "appendSuggestion": {
      if (!reflection.showReference || reflection.selectedSuggestionId !== action.id) return session;
      const value = withSuggestion(session.plan.action, suggestions[action.language][action.id]);
      if (value.length > MEMO_LIMIT) return session;
      return dialogueReducer({ ...session, contextReflection: { ...reflection, showReference: false } }, { type: "writeMemo", value });
    }
    case "dismissReference":
      return reflection.showReference ? { ...session, contextReflection: { ...reflection, showReference: false } } : session;
    case "reset": return createSession();
    case "example": return {
      ...createSession(),
      answers: { leisure: "leisure_151_plus", transport: "transport_151_plus", sedentary: "sedentary_8_plus" },
      demo: true
    };
    case "answer": {
      if (session.answers[action.questionId] === action.optionId) return session;
      const nonresponses = { ...session.nonresponses };
      delete nonresponses[action.questionId];
      return reviewFollowingSteps({ ...session, answers: { ...session.answers, [action.questionId]: action.optionId }, nonresponses });
    }
    case "nonresponse": {
      if (!session.answers[action.questionId] && (session.nonresponses[action.questionId] ?? "") === action.value) return session;
      const answers = { ...session.answers };
      const nonresponses = { ...session.nonresponses };
      delete answers[action.questionId];
      if (action.value) nonresponses[action.questionId] = action.value;
      else delete nonresponses[action.questionId];
      return reviewFollowingSteps({ ...session, answers, nonresponses });
    }
    case "contextMode":
      if (session.context.mode === action.mode) return session;
      // Switching to talk-only erases every previously entered note.
      return { ...session, contextReflection: { ...reflection, showReference: false, selectedSuggestionId: null }, context: { ...emptyContext, mode: action.mode }, contextReviewed: false, planNeedsReview: false, plan: { ...emptyPlan } };
    case "contextField":
      if (session.context.mode !== "notes" || session.context[action.field] === action.value) return session;
      // Editing optional notes must not silently erase a plan. Preserve it and
      // label it for review without blocking responses, copying, or printing.
      return { ...session, context: { ...session.context, [action.field]: action.value }, contextReviewed: false, planNeedsReview: session.planNeedsReview || Object.values(session.plan).some(Boolean) };
    case "reviewContext":
      // Retained for source compatibility with Dialogue 1.0. This flag is not
      // proof of consent and no longer gates optional notes, plans, or export.
      return session.context.mode ? { ...session, contextReviewed: true } : session;
    case "acknowledgePlanReview":
      return session.context.mode === "notes" ? { ...session, planNeedsReview: false } : session;
    case "planChoice":
      if (session.context.mode !== "notes" || session.plan.choice === action.choice) return session;
      return { ...session, planNeedsReview: false, plan: { ...emptyPlan, choice: action.choice } };
    case "planDomain":
      if (session.context.mode !== "notes" || !["change", "maintain"].includes(session.plan.choice) || session.plan.domain === action.domain) return session;
      return { ...session, plan: { ...emptyPlan, choice: session.plan.choice, domain: action.domain } };
    case "planField":
      if (session.context.mode !== "notes" || !["change", "maintain"].includes(session.plan.choice)) return session;
      return { ...session, plan: { ...session.plan, [action.field]: action.value } };
    case "writeMemo": {
      const field = action.field ?? "action";
      if (!session.plan[field] && !action.value.trim()) return session;
      if (session.context.mode === "notes" && session.plan[field] === action.value) return session;
      // Writing is an explicit request to record a note, not a choice to
      // change habits. Keep context, choices, details and pending review;
      // only an entirely cleared plan no longer needs review.
      const plan = { ...session.plan, [field]: action.value };
      return {
        ...session,
        context: { ...session.context, mode: "notes" },
        plan,
        planNeedsReview: Object.values(plan).some(value => value.trim()) && session.planNeedsReview
      };
    }
    case "insertShortBout":
      // Recheck the current state atomically: a stale or repeated suggestion
      // click must never overwrite the participant's action or select a plan.
      if (session.context.mode !== "notes" || session.plan.choice !== "change" || session.plan.action.trim() || !action.value.trim()) return session;
      return { ...session, plan: { ...session.plan, action: action.value } };
    case "startShortBout":
      // The example button is an explicit choice to start a change draft.
      // Recheck here so stale clicks cannot replace existing text or a choice
      // to maintain habits / make no new change.
      if (!["", "change"].includes(session.plan.choice) || session.plan.action.trim() || !action.value.trim()) return session;
      return {
        ...session,
        context: { ...session.context, mode: "notes" },
        plan: { ...session.plan, choice: "change", action: action.value }
      };
    case "noteShortBout":
      // Copying an example to a note does not decide to change habits.
      // Preserve any prior choice/details and reject stale or repeated clicks.
      if (!["", "change"].includes(session.plan.choice) || session.plan.action.trim() || !action.value.trim()) return session;
      return {
        ...session,
        context: { ...session.context, mode: "notes" },
        plan: { ...session.plan, action: action.value }
      };
  }
}

export function referenceScore(answers: AnswerMap) {
  return isCompleteAnswerMap(answers) ? calculateScores(answers) : null;
}
