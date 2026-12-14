"use client";

import { useRef } from "react";
import type { Dispatch } from "react";
import type { DialogueAction, DialogueSession } from "../lib/dialogue.ts";
import type { Language } from "../lib/types.ts";
import { BURDENS, REFRESHMENTS, reflect, suggestions } from "../lib/reflection.ts";
import type { Burden, Refreshment } from "../lib/reflection.ts";

const labels = {
  ja: {
    burden: "この1週間、仕事や家事などで、体の負担をどのくらい感じましたか？",
    burdenHint: "育児・介護・通勤や買い物などの移動も含めて考えてください。",
    refreshment: "この1週間、自由な時間に体を動かすことは、気分転換になりましたか？",
    refreshmentHint: "散歩・体操・スポーツ・趣味の園芸など、自分で選んだ活動についてお答えください。",
    none: "ほとんど感じなかった", some: "少し感じた", high: "かなり感じた",
    not_applicable: "こうした活動はなかった", refreshed: "なった",
    not_refreshed: "あまりならなかった", no_activity: "そのような活動はしなかった",
    unsure: "わからない", skipped: "この質問には答えない",
    start: "2問に答えて、行動例を選ぶ", hide: "2問を閉じる",
    intro: "今の暮らしに合う行動を考えるための、任意の2問です。気になる項目だけ答えられます。回答は点数に影響しません。",
    heading: "今の暮らしに合わせて選ぶ", updated: "下の振り返りを更新しました。",
    useIdea: "この案をメモする", own: "自分で考えてメモする", general: "一般の行動例を見る",
    close: "今回は選ばずに終える", readOnly: "必要ならメモ画面へ（任意）"
  },
  en: {
    burden: "Over the past week, how physically demanding did work, household tasks or similar daily activities feel to you?",
    burdenHint: "Include childcare, caregiving and travel such as commuting or shopping.",
    refreshment: "Over the past week, did being physically active in your free time help you feel refreshed?",
    refreshmentHint: "Think about activities you chose, such as walking, exercise, sports or gardening as a hobby.",
    none: "Little or no physical burden", some: "Some physical burden", high: "A lot of physical burden",
    not_applicable: "I did not do these activities", refreshed: "Yes",
    not_refreshed: "Not much", no_activity: "I did not do these activities",
    unsure: "Not sure", skipped: "Prefer not to answer this question",
    start: "Answer two optional questions to explore ideas", hide: "Close the two questions",
    intro: "These two optional questions can help you consider ideas that fit your life. Answer either or both. Your answers do not affect the score.",
    heading: "Choose what fits your life", updated: "Reflection updated below.",
    useIdea: "Use this idea in my note", own: "Write my own idea", general: "See general activity ideas",
    close: "Close without choosing an idea", readOnly: "Open the note if useful (optional)"
  }
};

type Props = {
  language: Language;
  reflection: DialogueSession["contextReflection"];
  dispatch: Dispatch<DialogueAction>;
  onOpenPlan: () => void;
  onGeneral: () => void;
};

export function ReflectionQuestions({ language, reflection, dispatch, onOpenPlan, onGeneral }: Props) {
  const c = labels[language];
  const toggle = useRef<HTMLButtonElement>(null);
  const { expanded, burden, refreshment } = reflection;
  const { summary, ideas } = reflect(burden, refreshment, language);

  function question<T extends NonNullable<Burden | Refreshment>>(
    field: "burden" | "refreshment", options: readonly T[], value: T | null, select: (value: T | null) => void
  ) {
    const name = `reflection-${field}`;
    return <fieldset className="reflection-question" aria-describedby={`${name}-hint`}>
      <legend><span aria-hidden="true">{field === "burden" ? 1 : 2}</span>{c[field]}</legend>
      <p className="hint" id={`${name}-hint`}>{c[`${field}Hint`]}</p>
      <div className="reflection-options">
        {options.map(option => option === "skipped"
          ? <button key={option} type="button" className="text-button reflection-skip" aria-pressed={value === option}
              onClick={() => select(value === option ? null : option)}>
              {value === option && <span aria-hidden="true">✓ </span>}{c.skipped}
            </button>
          : <label key={option} className="option-row">
              <input type="radio" autoComplete="off" name={name} value={option} checked={value === option} onChange={() => select(option)} />
              <span>{c[option]}</span>
            </label>)}
      </div>
    </fieldset>;
  }

  return <div className="reflection no-print">
    <div className="reflection-actions">
      <button type="button" className="secondary-button reflection-toggle" ref={toggle}
        aria-expanded={expanded} aria-controls="reflection-body" onClick={() => dispatch({ type: "expandReflection", expanded: !expanded })}>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span> {expanded ? c.hide : c.start}
      </button>
      {!expanded && <button type="button" className="text-button" onClick={onOpenPlan}>{c.readOnly}</button>}
    </div>
    <div id="reflection-body" hidden={!expanded}>
      <p className="reflection-intro">{c.intro}</p>
      {question("burden", BURDENS, burden, value => dispatch({ type: "burden", value }))}
      {question("refreshment", REFRESHMENTS, refreshment, value => dispatch({ type: "refreshment", value }))}
      <div className="sr-only" role="status" aria-atomic="true">
        {summary && <span key={`${burden}-${refreshment}`}>{c.updated}</span>}
      </div>
      {summary && <section className="reflection-result" aria-labelledby="reflection-heading">
        <h3 id="reflection-heading">{c.heading}</h3>
        <p>{summary}</p>
        {ideas.length > 0 && <ul className="reflection-ideas">
          {ideas.map(id => <li key={id}>
            <span id={`reflection-${id}`}>{suggestions[language][id]}</span>
            <button className="secondary-button" type="button" aria-describedby={`reflection-${id}`} onClick={() => {
              dispatch({ type: "noteSuggestion", id, language });
              onOpenPlan();
            }}>{c.useIdea}</button>
          </li>)}
        </ul>}
      </section>}
      <div className="reflection-actions">
        {ideas.length === 0 && <button type="button" className="text-button" onClick={onGeneral}>{c.general}</button>}
        <button className="secondary-button" type="button" onClick={onOpenPlan}>{c.own}</button>
        <button className="text-button" type="button" onClick={() => {
          dispatch({ type: "expandReflection", expanded: false });
          toggle.current?.focus();
        }}>{c.close}</button>
      </div>
    </div>
  </div>;
}
