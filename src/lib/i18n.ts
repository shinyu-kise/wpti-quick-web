import { DIALOGUE_VERSION, INSTRUMENT_VERSION, REFLECTION_VERSION, WEB_VERSION } from "./versions.ts";
import type { Language, OptionId, QuestionId, ScoreBand } from "./types.ts";

export type QuestionCopy = {
  id: QuestionId;
  title: string;
  options: Array<{
    id: OptionId;
    label: string;
  }>;
};

type AppCopy = {
  languageName: string;
  nav: Record<"home" | "assessment" | "results" | "about" | "howTo" | "citation" | "policy", string>;
  common: {
    appTitle: string;
    start: string;
    restart: string;
    print: string;
    calculate: string;
    points: string;
    outOf100: string;
  };
  home: {
    eyebrow: string;
    title: string;
    body: string;
  };
  assessment: {
    title: string;
    intro: string;
    recallPeriod: string;
    progress: string;
    answered: string;
    incomplete: string;
  };
  results: {
    title: string;
    totalScore: string;
    scoreRange: string;
    interpretation: string;
    domainBreakdown: string;
    scoreComposition: string;
    discussionFocus: string;
    focusExplanationSingle: string;
    focusExplanationMultiple: string;
    visualGauge: string;
    noResult: string;
    date: string;
    printableSummary: string;
  };
  domainLabels: Record<QuestionId, string>;
  scoreBands: Record<ScoreBand, string>;
  interpretations: Record<ScoreBand, string>;
  privacyStatement: string;
  about: {
    paragraphs: string[];
    byline: string;
  };
  howTo: {
    title: string;
    bullets: string[];
  };
  citation: {
    title: string;
    text: string;
  };
  policy: {
    title: string;
    bullets: string[];
  };
  questions: QuestionCopy[];
};

const citationText =
  "Kise S. (2026). Operationalizing wellness in physiotherapy: development and validation of a 0-100 wellness physical therapy index from a national population survey. Physiotherapy Theory and Practice. 42(9):1171–1180. https://doi.org/10.1080/09593985.2026.2621961";

export const copy: Record<Language, AppCopy> = {
  ja: {
    languageName: "日本語",
    nav: {
      home: "ホーム",
      assessment: "生活行動",
      results: "まとめ",
      about: "WPTIに込めた思い",
      howTo: "使い方",
      citation: "参考文献",
      policy: "利用上の注意"
    },
    common: {
      appTitle: `WPTI-Quick Web v${WEB_VERSION}`,
      start: "生活行動から話し始める",
      restart: "入力をすべて消す",
      print: "印刷 / PDF保存",
      calculate: "生活の背景を話す",
      points: "点",
      outOf100: "100点満点"
    },
    home: {
      eyebrow: `WPTI-Quick Web v${WEB_VERSION}`,
      title: "運動と座る時間を振り返りましょう。",
      body: "余暇・移動における身体活動と座位時間を、3つの質問で確認します。一人で、または理学療法士などの支援者と一緒に生活を振り返り、取り組みやすい行動を選ぶためのツールです。"
    },
    assessment: {
      title: "3領域の生活行動を確認する",
      intro: "過去1週間の平均的な状況について、回答できる項目を選んでください。迷う場合や答えにくい場合は保留できます。未回答のままでも、生活の背景を話す画面へ進めます。",
      recallPeriod: "Quick v1.0の回答の想起期間：過去1週間の平均的な状況",
      progress: "進捗",
      answered: "回答済み",
      incomplete: "未回答や保留があっても、対話に進めます。参考点は全項目に回答した場合だけ計算します。"
    },
    results: {
      title: "結果",
      totalScore: "合計スコア",
      scoreRange: "スコア範囲",
      interpretation: "解釈",
      domainBreakdown: "領域別スコア",
      scoreComposition: "あなたのスコア構成",
      discussionFocus: "現在、話題にしやすい項目：",
      focusExplanationSingle:
        "この項目は、今回の回答の中で相対的にスコアが低い項目です。生活行動を振り返る際の話題として活用できます。",
      focusExplanationMultiple:
        "これらの項目は、今回の回答の中で相対的にスコアが低い項目です。生活行動を振り返る際の話題として活用できます。",
      visualGauge: "0から100の視覚ゲージ",
      noResult: "まだ結果はありません。評価を完了してください。",
      date: "日付",
      printableSummary: "印刷用サマリー"
    },
    domainLabels: {
      leisure: "余暇・運動での身体活動",
      transport: "移動に伴う身体活動",
      sedentary: "座位・臥位行動"
    },
    scoreBands: {
      low: "0–34点",
      middle: "35–59点",
      high: "60点以上"
    },
    interpretations: {
      low: "行動の選択肢を広げる話題にしやすい段階",
      middle: "改善余地のある行動が特定しやすい段階",
      high: "維持や生活環境変化への備えを話題にしやすい段階"
    },
    privacyStatement:
      "回答・背景・計画はこの画面のメモリ内だけで扱い、自動送信・自動保存しません。氏名など個人を特定できる情報は入力しないでください。",
    about: {
      paragraphs: [
        "私が目指しているのは、豊かに暮らすことが健康につながる社会です。",
        "行きたい場所がある。会いたい人がいる。好きなことを続けたい。観光学と理学療法を学ぶなかで、私は、人が体を動かす理由は、その人が楽しみにしていることや、大切にしている日常のなかにあると考えるようになりました。",
        "その視点から、余暇・移動・座る時間を一緒に捉える指標「WPTI」を開発しました。WPTI-Quickは、その考え方を日々の暮らしに生かすためのツールです。診療の場でも、地域でも、職場でも、「これからどんなふうに過ごしたいか」を話すきっかけになればと願っています。"
      ],
      byline: "開発者　喜瀬 真雄"
    },
    howTo: {
      title: "使い方",
      bullets: [
        "対象者: 成人",
        "過去1週間の平均的な状況を振り返って、3問に答えます。生活背景に別の時期をメモしても、3問で振り返る期間は変わりません。",
        "回答できる項目を選びます。わからない・答えにくい・未回答のままでも対話できます。",
        "結果画面では、3つの項目の回答と点数を見られます。「生活をもう少し詳しく振り返る（任意）」では、気になる質問に答えると行動例が表示されます。読むだけでも構いません。",
        "行動例はメモに入れて編集できます。誰かと使う場合は、記録してよい内容を本人と確認してください。コピー・印刷・PDF保存には、メモに入れた案も含まれます。任意の2問への回答は含まれません。再読み込みやリセットで画面の入力は消えます。"
      ]
    },
    citation: {
      title: "参考文献",
      text: citationText
    },
    policy: {
      title: "利用上の注意",
      bullets: [
        "WPTI-Quick v1.0は、臨床・教育・研究目的で無料で利用できます。",
        "質問文・選択肢・配点はQuick v1.0を保持しています。利用者が独自に改変して同じ版として使用することはできません。",
        "利用時には原著WPTI論文を引用し、使用したQuick・対話支援・生活の振り返り・Webの各版を記載してください。",
        "診断、個人の優劣付け、疾病リスクの推定を目的としません。",
        `対話支援（${DIALOGUE_VERSION}）の保留状態・生活背景・計画と、生活の振り返り（${REFLECTION_VERSION}）の回答は、Quick v${INSTRUMENT_VERSION}の採点対象外です。研究利用では必要な同意・倫理承認範囲を別に確認してください。`
      ]
    },
    questions: [
      {
        id: "leisure",
        title: "余暇・運動での身体活動（息が少し弾む程度以上の運動）",
        options: [
          { id: "leisure_0_30", label: "0–30 分／週" },
          { id: "leisure_31_90", label: "31–90 分／週" },
          { id: "leisure_91_150", label: "91–150 分／週" },
          { id: "leisure_151_plus", label: "151 分以上／週" }
        ]
      },
      {
        id: "transport",
        title: "移動に伴う身体活動（歩行・自転車による移動）",
        options: [
          { id: "transport_0_30", label: "0–30 分／週" },
          { id: "transport_31_90", label: "31–90 分／週" },
          { id: "transport_91_150", label: "91–150 分／週" },
          { id: "transport_151_plus", label: "151 分以上／週" }
        ]
      },
      {
        id: "sedentary",
        title: "覚醒時の座位・臥位時間（睡眠を除く）",
        options: [
          { id: "sedentary_8_plus", label: "8 時間以上／日" },
          { id: "sedentary_6_7", label: "6–7 時間／日" },
          { id: "sedentary_4_5", label: "4–5 時間／日" },
          { id: "sedentary_3_or_less", label: "3 時間以下／日" }
        ]
      }
    ]
  },
  en: {
    languageName: "English",
    nav: {
      home: "Home",
      assessment: "Daily behavior",
      results: "Summary",
      about: "Why I developed the WPTI",
      howTo: "How to use",
      citation: "Citation",
      policy: "Policy"
    },
    common: {
      appTitle: `WPTI-Quick Web v${WEB_VERSION}`,
      start: "Start with daily behavior",
      restart: "Clear all inputs",
      print: "Print / Save as PDF",
      calculate: "Discuss life circumstances",
      points: "points",
      outOf100: "out of 100"
    },
    home: {
      eyebrow: `WPTI-Quick Web v${WEB_VERSION}`,
      title: "Move, travel, sit. Reflect on daily life. Choose a next step.",
      body: "Explore leisure and transport activity and sedentary time with three questions. Use the results on your own or with a physiotherapist or another support person to reflect on daily life and choose a manageable next step."
    },
    assessment: {
      title: "Explore three areas of daily behavior",
      intro: "Consider the average situation during the past 1 week and select responses where you can. If unsure or unable to answer, leave an item unresolved. You can continue to discuss life circumstances with unanswered items.",
      recallPeriod: "Quick v1.0 response recall period: average situation during the past 1 week",
      progress: "Progress",
      answered: "answered",
      incomplete: "You can continue the conversation with unanswered or unresolved items. A reference total is calculated only with all instrument responses."
    },
    results: {
      title: "Results",
      totalScore: "Total score",
      scoreRange: "Score range",
      interpretation: "Interpretation",
      domainBreakdown: "Domain score breakdown",
      scoreComposition: "Score composition",
      discussionFocus: "Current discussion focus:",
      focusExplanationSingle:
        "This item had a relatively lower score in your current responses. It may be useful as a starting point for reflecting on daily movement behavior.",
      focusExplanationMultiple:
        "These items had relatively lower scores in your current responses. They may be useful as starting points for reflecting on daily movement behavior.",
      visualGauge: "Visual score gauge from 0 to 100",
      noResult: "No result yet. Complete the assessment first.",
      date: "Date",
      printableSummary: "Printable summary"
    },
    domainLabels: {
      leisure: "Leisure-time / exercise physical activity",
      transport: "Transport-related physical activity",
      sedentary: "Sedentary or reclining behavior"
    },
    scoreBands: {
      low: "0–34 points",
      middle: "35–59 points",
      high: "60 points or higher"
    },
    interpretations: {
      low: "A stage where discussion can focus on expanding options for daily movement behavior.",
      middle: "A stage where modifiable behaviors can be identified more concretely.",
      high: "A stage where discussion can focus on maintenance and preparation for changes in life context."
    },
    privacyStatement:
      "Responses, context, and plans stay in this page’s memory without automatic transmission or saving. Do not enter personal identifiers.",
    about: {
      paragraphs: [
        "I want to see a society where living a fulfilling life contributes to health.",
        "A place you want to go. Someone you want to see. Something you love and want to keep doing. Studying tourism and physiotherapy led me to see how our reasons for moving grow out of what we look forward to and value in everyday life.",
        "With that in mind, I developed the WPTI to bring together activity in our free time, walking or cycling to get around, and time spent sitting. WPTI-Quick brings this idea into daily life. In a clinic, in the community, or at work, I hope it helps start a conversation about how you would like to spend your days."
      ],
      byline: "Developed by Shinyu Kise"
    },
    howTo: {
      title: "How to use",
      bullets: [
        "Target users: adults",
        "Recall period for the three items: average situation during the past 1 week. The optional context-period note is separate and does not change this recall period.",
        "Select responses where possible. Unsure, unable to answer, and unanswered items do not prevent a conversation.",
        "The results show your responses and scores across three areas. Open “Reflect a little more on daily life (optional)” to read the prompts or answer either or both questions to explore ideas.",
        "You can add an idea to your note and edit it. If using this with someone else, agree what may be recorded. Copies, printouts and PDFs include ideas added to your notes and exclude your answers to the two optional questions. Reloading or resetting clears page inputs."
      ]
    },
    citation: {
      title: "Citation",
      text: citationText
    },
    policy: {
      title: "Policy",
      bullets: [
        "WPTI-Quick v1.0 is free to use for clinical, educational, and research purposes.",
        "Quick v1.0 questions, response options, and points are preserved. Do not label modified questions, response options, or points as Quick v1.0.",
        "Cite the original WPTI article and record the Quick, Dialogue, Reflection and Web versions used.",
        "This tool is not intended for diagnosis, ranking individuals, or estimating disease risk.",
        `Nonresponses, context and plans in Dialogue ${DIALOGUE_VERSION} and optional answers in Reflection ${REFLECTION_VERSION} do not affect Quick v${INSTRUMENT_VERSION} scores. Check consent and applicable ethics approval separately for research use.`
      ]
    },
    questions: [
      {
        id: "leisure",
        title: "Leisure/exercise physical activity involving at least light breathlessness",
        options: [
          { id: "leisure_0_30", label: "0–30 min/week" },
          { id: "leisure_31_90", label: "31–90 min/week" },
          { id: "leisure_91_150", label: "91–150 min/week" },
          { id: "leisure_151_plus", label: "≥151 min/week" }
        ]
      },
      {
        id: "transport",
        title: "Transport-related physical activity such as walking or cycling",
        options: [
          { id: "transport_0_30", label: "0–30 min/week" },
          { id: "transport_31_90", label: "31–90 min/week" },
          { id: "transport_91_150", label: "91–150 min/week" },
          { id: "transport_151_plus", label: "≥151 min/week" }
        ]
      },
      {
        id: "sedentary",
        title: "Sedentary or reclining time while awake, excluding sleep",
        options: [
          { id: "sedentary_8_plus", label: "≥8 hours/day" },
          { id: "sedentary_6_7", label: "6–7 hours/day" },
          { id: "sedentary_4_5", label: "4–5 hours/day" },
          { id: "sedentary_3_or_less", label: "≤3 hours/day" }
        ]
      }
    ]
  }
};
