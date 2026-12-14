import assert from "node:assert/strict";
import test from "node:test";
import { createSession, dialogueReducer as reduce, referenceScore, MEMO_LIMIT } from "./dialogue.ts";
import type { DialogueSession } from "./dialogue.ts";
import { getDomainFeedback } from "./domain-feedback.ts";
import { buildSummary } from "./practice.ts";
import { BURDENS, REFRESHMENTS, suggestions } from "./reflection.ts";
import { languages } from "./types.ts";

const open = { type: "expandReflection", expanded: true } as const;
const close = { ...open, expanded: false } as const;
const choose = { type: "noteSuggestion", id: "rest", language: "ja" } as const;
const append = { ...choose, type: "appendSuggestion" } as const;

function withBurden(session = createSession()) {
  return reduce(reduce(session, open), { type: "burden", value: "high" });
}

test("all 42 reflection pairs preserve scores, domain comparisons and both exports for complete and incomplete Quick inputs", () => {
  const complete = reduce(createSession(), { type: "example" });
  const partial = reduce(complete, { type: "nonresponse", questionId: "leisure", value: "unsure" });
  for (const before of [complete, partial, createSession()]) {
    const score = referenceScore(before.answers);
    const feedback = getDomainFeedback(before.answers);
    for (const burden of [null, ...BURDENS]) {
      for (const refreshment of [null, ...REFRESHMENTS]) {
        const first = reduce(reduce(before, open), { type: "burden", value: burden });
        const after = reduce(first, { type: "refreshment", value: refreshment });
        assert.equal(after.contextReflection.burden, burden);
        assert.equal(after.contextReflection.refreshment, refreshment);
        assert.equal(after.answers, before.answers);
        assert.equal(after.nonresponses, before.nonresponses);
        assert.deepEqual(referenceScore(after.answers), score);
        assert.deepEqual(getDomainFeedback(after.answers), feedback);
        assert.equal(after.plan, before.plan);
        for (const language of languages) {
          assert.equal(buildSummary(after, language, "D"), buildSummary(before, language, "D"));
        }
      }
    }
  }
});

test("only a currently offered suggestion can draft a note, without creating a plan decision", () => {
  const initial = withBurden();
  assert.equal(reduce(initial, { ...choose, id: "keep" }), initial);
  const hidden = reduce(initial, close);
  assert.equal(reduce(hidden, choose), hidden);
  for (const language of languages) {
    const noted = reduce(initial, { ...choose, language });
    assert.equal(noted.plan.action, suggestions[language].rest);
    assert.equal(noted.plan.choice, "");
    assert.equal(noted.contextReflection.selectedSuggestionId, "rest");
    assert.equal(noted.contextReflection.showReference, false);
    assert.ok(buildSummary(noted, language, "D").includes(suggestions[language].rest));
    const edited = reduce(noted, { type: "writeMemo", value: "Edited note" });
    const changed = reduce(edited, { type: "burden", value: "none" });
    assert.equal(changed.plan, edited.plan);
    assert.equal(changed.plan.action, "Edited note");
    assert.equal(changed.contextReflection.selectedSuggestionId, "rest");
    assert.equal(reduce(changed, choose), changed);
    assert.deepEqual(reduce(reduce(changed, close), open), changed);
    assert.deepEqual(reduce(changed, { type: "reset" }), createSession());
  }
});

test("protected decisions, context, details and review flags survive opening, closing, changing answers and explicit append", () => {
  for (const choice of ["", "change", "maintain", "none"] as const) {
    for (const action of ["", "Existing note"]) {
      const base = createSession();
      const before: DialogueSession = {
        ...base, context: { ...base.context, mode: "notes", demands: "Home", supports: "Family" },
        contextReviewed: true, planNeedsReview: true,
        plan: { choice, domain: "other", action, when: "Evening", support: "Friend", review: "2026-12-21" }
      };
      const selected = reduce(withBurden(before), choose);
      assert.equal(selected.contextReflection.showReference, true);
      assert.equal(selected.context, before.context);
      assert.equal(selected.plan, before.plan);
      const dismissed = reduce(selected, { type: "dismissReference" });
      assert.equal(reduce(dismissed, append), dismissed);
      const closed = reduce(reduce(dismissed, { type: "refreshment", value: "no_activity" }), close);
      assert.equal(closed.plan, before.plan);
      assert.equal(closed.context, before.context);
      for (const language of languages) {
        assert.equal(buildSummary(selected, language, "D"), buildSummary(before, language, "D"));
        assert.equal(buildSummary(closed, language, "D"), buildSummary(before, language, "D"));
      }
      const added = reduce(selected, append);
      assert.deepEqual(added.plan, { ...before.plan, action: [action, suggestions.ja.rest].filter(Boolean).join("\n") });
      assert.deepEqual(added.context, before.context);
      assert.ok(added.contextReviewed && added.planNeedsReview);
      assert.equal(reduce(added, append), added);
    }
  }
});

test("even an empty maintain/defer decision is protected and a long memo can never be truncated", () => {
  for (const choice of ["maintain", "none"] as const) {
    const notes = reduce(withBurden(), { type: "contextMode", mode: "notes" });
    const before = reduce(notes, { type: "planChoice", choice });
    const selected = reduce(before, choose);
    assert.equal(selected.plan, before.plan);
    assert.equal(selected.contextReflection.showReference, true);
    const full = reduce(selected, { type: "writeMemo", value: "a".repeat(MEMO_LIMIT) });
    assert.equal(reduce(full, append), full);
    const edited = reduce(full, { type: "writeMemo", value: "Revised" });
    assert.equal(reduce(edited, append).plan.action, "Revised\n" + suggestions.ja.rest);
  }
});
