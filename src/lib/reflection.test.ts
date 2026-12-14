import assert from "node:assert/strict";
import test from "node:test";
import { BURDENS, REFRESHMENTS, reflect, suggestions } from "./reflection.ts";
import { languages } from "./types.ts";

test("all 42 pairs have the same ordered choices in both languages and no more than three distinct ideas", () => {
  const reached = new Set<string>();
  let count = 0;
  for (const burden of [null, ...BURDENS]) {
    for (const refreshment of [null, ...REFRESHMENTS]) {
      const ja = reflect(burden, refreshment, "ja");
      const en = reflect(burden, refreshment, "en");
      assert.deepEqual(ja.ideas, en.ideas);
      assert.ok(ja.ideas.length <= 3);
      assert.equal(new Set(ja.ideas).size, ja.ideas.length);
      for (const id of ja.ideas) {
        reached.add(id);
        for (const lang of languages) assert.ok(suggestions[lang][id].trim());
      }
      for (const { summary } of [ja, en]) {
        assert.equal(Boolean(summary.trim()), burden !== null || refreshment !== null);
        assert.ok((summary.match(/[。.]/g) ?? []).length <= 2);
      }
      count++;
    }
  }
  assert.equal(count, 42);
  for (const language of languages) assert.deepEqual(new Set(Object.keys(suggestions[language])), reached);
});

test("high burden puts rest and sharing first, some burden leads with the selected activity experience", () => {
  for (const lang of languages) {
    for (const [answer, idea] of [["refreshed", "keep"], ["not_refreshed", "adapt"], ["no_activity", "explore"]] as const) {
      assert.deepEqual(reflect("high", answer, lang).ideas, ["rest", "share", idea]);
      assert.deepEqual(reflect("some", answer, lang).ideas, [idea, "rest", "share"]);
    }
    for (const burden of ["some", "high"] as const) {
      for (const uncertain of [null, "unsure", "skipped"] as const) {
        assert.deepEqual(reflect(burden, uncertain, lang).ideas, ["rest", "share"]);
        assert.equal(reflect(burden, uncertain, lang).summary, reflect(burden, null, lang).summary);
      }
    }
  }
});

test("no burden priority preserves distinct experiences and the choice to continue for another purpose", () => {
  for (const lang of languages) {
    for (const burden of [null, "not_applicable", "unsure", "skipped", "none"] as const) {
      assert.deepEqual(reflect(burden, "refreshed", lang).ideas, ["keep", "routine"]);
      assert.deepEqual(reflect(burden, "not_refreshed", lang).ideas, ["adapt", "alternative", "purpose"]);
      assert.deepEqual(reflect(burden, "no_activity", lang).ideas, ["explore", "opportunity"]);
      assert.notEqual(reflect(burden, "no_activity", lang).summary, reflect(burden, "not_refreshed", lang).summary);
    }
  }
});

test("unanswered, unclear and inapplicable responses do not imply burden, satisfaction or inactivity", () => {
  for (const lang of languages) {
    assert.deepEqual(reflect(null, null, lang), { summary: "", ideas: [] });
    const open = reflect("unsure", "unsure", lang);
    assert.deepEqual(open.ideas, []);
    assert.notEqual(reflect("none", null, lang).summary, open.summary);
    for (const burden of [null, "not_applicable", "unsure", "skipped"] as const) {
      for (const answer of ["refreshed", "not_refreshed", "no_activity"] as const) {
        assert.deepEqual(reflect(burden, answer, lang), reflect(null, answer, lang));
      }
      for (const uncertain of [null, "unsure", "skipped"] as const) {
        if (burden !== null || uncertain !== null) assert.deepEqual(reflect(burden, uncertain, lang), open);
      }
    }
  }
});
