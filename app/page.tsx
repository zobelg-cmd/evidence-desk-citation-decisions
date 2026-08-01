"use client";

import { useEffect, useMemo, useState } from "react";

type Microscope = { author: string; date: string; locator: string; punctuation: string; placement: string };
type CaseItem = {
  id: string;
  skill: string;
  eyebrow: string;
  source: string;
  prompt: string;
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
  microscope: Microscope;
};

const extraCases: CaseItem[] = [
  { id:"paraphrase-lee", skill:"Paraphrase", eyebrow:"Research summary", source:"Jordan Lee · 2019 · Study of peer coaching", prompt:"You summarize a finding without quoting. Which citation is complete?", stem:"Peer coaching helped participants identify practical next steps", options:["Peer coaching helped participants identify practical next steps (Lee, 2019).","Peer coaching helped participants identify practical next steps (Lee).","Peer coaching helped participants identify practical next steps (2019, p. 12)."], answer:0, explanation:"A parenthetical citation for a paraphrase includes the author and year; a locator is optional.", microscope:{author:"Lee",date:"2019",locator:"Optional for a paraphrase",punctuation:"Comma separates author and year",placement:"Citation appears before the period"}},
  { id:"quote-santos", skill:"Direct quotation", eyebrow:"Analysis memo", source:"Inez Santos · 2020 · p. 83", prompt:"Which option correctly cites the exact wording?", stem:"Shared vocabulary reduces avoidable rework", options:['“Shared vocabulary reduces avoidable rework” (Santos, 2020, p. 83).','“Shared vocabulary reduces avoidable rework.” (Santos, 2020)','“Shared vocabulary reduces avoidable rework” (Santos p. 83).'], answer:0, explanation:"A direct quotation needs author, year, and a locator; the sentence period follows the citation.", microscope:{author:"Santos",date:"2020",locator:"p. 83",punctuation:"Commas divide citation elements",placement:"Citation follows the quotation; period follows citation"}},
  { id:"quote-paragraph-kim", skill:"Quotation locator", eyebrow:"Web review", source:"Avery Kim · 2022 · unpaginated article · paragraph 9", prompt:"The quoted page has numbered paragraphs. Which citation is traceable?", stem:"Teams learn faster when questions remain visible", options:['“Teams learn faster when questions remain visible” (Kim, 2022, para. 9).','“Teams learn faster when questions remain visible” (Kim, 2022, p. 9).','“Teams learn faster when questions remain visible” (para. 9).'], answer:0, explanation:"For an unpaginated quotation, a paragraph number can serve as the locator.", microscope:{author:"Kim",date:"2022",locator:"para. 9 identifies the passage",punctuation:"Commas separate all three elements",placement:"The locator stays inside the citation"}},
  { id:"narrative-one", skill:"Narrative form", eyebrow:"Evaluation brief", source:"Malik Grant · 2021", prompt:"Which option makes the author part of the sentence?", stem:"The study connected short debriefs with clearer handoffs", options:["Grant (2021) connected short debriefs with clearer handoffs.","The study connected short debriefs with clearer handoffs (Grant, 2021).","(Grant, 2021) connected short debriefs with clearer handoffs."], answer:0, explanation:"In narrative form, the author appears in the prose and the year follows in parentheses.", microscope:{author:"Grant is part of the prose",date:"2021 follows the author",locator:"Not required for this paraphrase",punctuation:"No comma between narrative author and year",placement:"Only the year is parenthetical"}},
  { id:"parenthetical-one", skill:"Parenthetical form", eyebrow:"Literature note", source:"Elena Park · 2023", prompt:"Which option keeps both author and year parenthetical?", stem:"Structured reflection can improve planning accuracy", options:["Structured reflection can improve planning accuracy (Park, 2023).","Park (2023) found that structured reflection can improve planning accuracy.","Structured reflection (Park) can improve planning accuracy (2023)."], answer:0, explanation:"Parenthetical form places author and year together after the supported idea.", microscope:{author:"Park",date:"2023",locator:"Not required",punctuation:"Comma divides author and year",placement:"Citation directly follows the claim"}},
  { id:"two-parenthetical", skill:"Two authors", eyebrow:"Advisory note", source:"Rosa Vale and Theo Dunn · 2024", prompt:"How should two authors appear inside parentheses?", stem:"Clear agendas increased follow-through", options:["Clear agendas increased follow-through (Vale & Dunn, 2024).","Clear agendas increased follow-through (Vale and Dunn, 2024).","Clear agendas increased follow-through (Vale et al., 2024)."], answer:0, explanation:"Inside a parenthetical citation, connect two authors with an ampersand.", microscope:{author:"Vale & Dunn names both authors",date:"2024",locator:"Not required",punctuation:"Ampersand is used inside parentheses",placement:"Citation closes the paraphrased claim"}},
  { id:"two-narrative-quote", skill:"Two authors + quote", eyebrow:"Discussion post", source:"Nora Finch and Eli Ramos · 2018 · p. 26", prompt:"Choose the correctly formed narrative quotation.", stem:"Clarity is a form of professional care", options:['Finch and Ramos (2018) called clarity “a form of professional care” (p. 26).','Finch & Ramos (2018) called clarity “a form of professional care” (p. 26).','Finch and Ramos called clarity “a form of professional care” (2018, p. 26).'], answer:0, explanation:"Narrative prose uses ‘and’ between two authors; the year follows the names and the page follows the quotation.", microscope:{author:"Finch and Ramos are narrative",date:"2018 follows both names",locator:"p. 26 follows the quote",punctuation:"Final period follows the locator",placement:"Author/date introduce; locator closes"}},
  { id:"three-narrative", skill:"Three or more authors", eyebrow:"Methods note", source:"Tariq Reed, Eva Cho, Lina Bose, and Marc Hill · 2021", prompt:"How should this four-author work appear narratively?", stem:"The researchers documented a staged review process", options:["Reed et al. (2021) documented a staged review process.","Reed, Cho, Bose, and Hill (2021) documented a staged review process.","Reed and colleagues, 2021, documented a staged review process."], answer:0, explanation:"For three or more authors, use the first surname plus ‘et al.’ in each in-text citation.", microscope:{author:"Reed et al.",date:"2021",locator:"Not required",punctuation:"et al. includes a period",placement:"Year follows the narrative author form"}},
  { id:"three-parenthetical", skill:"Three or more authors", eyebrow:"Project brief", source:"Mina Cole, Owen Price, and Sara Webb · 2020", prompt:"Choose the correct parenthetical citation.", stem:"Rotating facilitation broadened participation", options:["Rotating facilitation broadened participation (Cole et al., 2020).","Rotating facilitation broadened participation (Cole, Price, & Webb, 2020).","Rotating facilitation broadened participation (Cole and others 2020)."], answer:0, explanation:"Three-author works use the first author plus ‘et al.’ in parenthetical citations.", microscope:{author:"Cole et al.",date:"2020",locator:"Not required",punctuation:"Comma precedes the year",placement:"Citation follows the paraphrase"}},
  { id:"group-author", skill:"Group author", eyebrow:"Sector scan", source:"Institute for Workplace Learning · 2022", prompt:"The organization is the named author. Which citation is correct?", stem:"Mentoring programs benefit from explicit role expectations", options:["Mentoring programs benefit from explicit role expectations (Institute for Workplace Learning, 2022).","Mentoring programs benefit from explicit role expectations (Workplace Learning, 2022).","Mentoring programs benefit from explicit role expectations (Anonymous, 2022)."], answer:0, explanation:"A group or organization can serve as the author; cite its name and the year.", microscope:{author:"Full organization name",date:"2022",locator:"Not required",punctuation:"Comma separates author and year",placement:"Group citation follows the claim"}},
  { id:"group-narrative", skill:"Group author narrative", eyebrow:"Planning report", source:"Council for Community Practice · 2021", prompt:"Which option uses the group author narratively?", stem:"The council recommends documenting decision criteria", options:["The Council for Community Practice (2021) recommends documenting decision criteria.","The Council for Community Practice recommends documenting decision criteria (2021).","The Council (for Community Practice, 2021) recommends documenting decision criteria."], answer:0, explanation:"A group author can be integrated into the sentence, with the year immediately following in parentheses.", microscope:{author:"Council for Community Practice is narrative",date:"2021 follows the group name",locator:"Not required",punctuation:"No comma before narrative year",placement:"Year sits immediately after group author"}},
  { id:"no-date-one", skill:"Missing date", eyebrow:"Resource review", source:"Morgan Ellis · publication date unavailable", prompt:"How should the missing date be represented?", stem:"A shared glossary can reduce ambiguity", options:["A shared glossary can reduce ambiguity (Ellis, n.d.).","A shared glossary can reduce ambiguity (Ellis, date unknown).","A shared glossary can reduce ambiguity (n.d., Ellis)."], answer:0, explanation:"Use ‘n.d.’ in the date position when a source has no publication date.", microscope:{author:"Ellis",date:"n.d. indicates no date",locator:"Not required",punctuation:"Comma separates author and n.d.",placement:"Citation follows the paraphrase"}},
  { id:"no-author-article", skill:"Missing author", eyebrow:"Issue brief", source:"Article title: “A Practical Guide to Listening” · 2020 · no author", prompt:"Which citation substitutes correctly for the missing author?", stem:"Listening protocols can slow premature decisions", options:['Listening protocols can slow premature decisions (“Practical Guide,” 2020).','Listening protocols can slow premature decisions (Anonymous, 2020).','Listening protocols can slow premature decisions (“A Practical Guide to Listening,” no author).'], answer:0, explanation:"When an article has no author, use a shortened version of its title in quotation marks and the year.", microscope:{author:"Shortened article title fills the author position",date:"2020",locator:"Not required",punctuation:"Title is in quotation marks",placement:"Title and year stay together"}},
  { id:"no-author-no-date", skill:"Missing author + date", eyebrow:"Resource note", source:"Web article: “Mapping Project Dependencies” · no author · no date", prompt:"Both author and date are unavailable. Which citation is usable?", stem:"Dependency maps can reveal hidden bottlenecks", options:['Dependency maps can reveal hidden bottlenecks (“Mapping Project Dependencies,” n.d.).','Dependency maps can reveal hidden bottlenecks (Anonymous, unknown).','Dependency maps can reveal hidden bottlenecks (n.a., n.d.).'], answer:0, explanation:"Use the title in the author position and ‘n.d.’ in the date position.", microscope:{author:"Shortened title substitutes for author",date:"n.d.",locator:"Not required",punctuation:"Comma separates title and date",placement:"Citation follows the claim"}},
  { id:"multiple-alpha", skill:"Multiple sources", eyebrow:"Synthesis paragraph", source:"Dina Adams · 2022; Hugo Chen · 2020", prompt:"Two different sources support one paraphrase. Choose the correctly ordered citation.", stem:"Visible decision logs can improve continuity", options:["Visible decision logs can improve continuity (Adams, 2022; Chen, 2020).","Visible decision logs can improve continuity (Chen, 2020, Adams, 2022).","Visible decision logs can improve continuity (Adams & Chen, 2020–2022)."], answer:0, explanation:"Separate different works with semicolons and order them alphabetically by first author surname.", microscope:{author:"Adams precedes Chen alphabetically",date:"Each work retains its year",locator:"Not required",punctuation:"Semicolon separates works",placement:"One parenthesis groups supporting sources"}},
  { id:"multiple-three", skill:"Multiple sources", eyebrow:"Evidence review", source:"Mara Bell · 2019; Kai Ortiz · 2021; Zoë Young · 2024", prompt:"Which citation clearly groups three supporting works?", stem:"Small experiments can inform later implementation", options:["Small experiments can inform later implementation (Bell, 2019; Ortiz, 2021; Young, 2024).","Small experiments can inform later implementation (Bell, Ortiz, & Young, 2019–2024).","Small experiments can inform later implementation (2019 Bell; 2021 Ortiz; 2024 Young)."], answer:0, explanation:"List distinct sources alphabetically and separate them with semicolons.", microscope:{author:"Bell, Ortiz, Young are alphabetized",date:"A year stays with each author",locator:"Not required",punctuation:"Semicolons distinguish sources",placement:"Sources share one parenthetical citation"}},
  { id:"same-author-years", skill:"Multiple works", eyebrow:"Research memo", source:"Sofia Malik · 2019 and 2023", prompt:"Two works by the same author support the claim. Which form is concise and traceable?", stem:"Feedback routines can evolve as teams mature", options:["Feedback routines can evolve as teams mature (Malik, 2019, 2023).","Feedback routines can evolve as teams mature (Malik, 2019; Malik, 2023).","Feedback routines can evolve as teams mature (Malik, 2019 & 2023)."], answer:0, explanation:"For multiple works by the same author, give the surname once and list the years separated by commas.", microscope:{author:"Malik appears once",date:"2019, 2023",locator:"Not required",punctuation:"Comma separates years for the same author",placement:"Citation follows the shared claim"}},
  { id:"quote-placement", skill:"Quotation punctuation", eyebrow:"Reflective analysis", source:"Ravi Nair · 2023 · p. 14", prompt:"Which sentence places punctuation correctly around the quotation citation?", stem:"Good questions create room for revision", options:['Nair (2023) wrote that “good questions create room for revision” (p. 14).','Nair (2023) wrote that “good questions create room for revision.” (p. 14)','Nair (2023) wrote that “good questions create room for revision (p. 14).”'], answer:0, explanation:"For this short quotation, the locator follows the closing quotation mark and the sentence period follows the locator.", microscope:{author:"Nair is narrative",date:"2023 follows author",locator:"p. 14 follows quotation",punctuation:"Final period comes after locator",placement:"Locator is outside quotation marks"}},
  { id:"quote-range", skill:"Page range", eyebrow:"Learning brief", source:"Keisha Boyd · 2022 · pp. 31–32", prompt:"The quotation crosses two pages. Which locator is appropriate?", stem:"Reflection becomes useful when it changes the next action", options:['“Reflection becomes useful when it changes the next action” (Boyd, 2022, pp. 31–32).','“Reflection becomes useful when it changes the next action” (Boyd, 2022, p. 31–32).','“Reflection becomes useful when it changes the next action” (Boyd, pp. 31–32).'], answer:0, explanation:"Use ‘pp.’ for a quotation spanning more than one page, along with author and year.", microscope:{author:"Boyd",date:"2022",locator:"pp. 31–32 shows a page range",punctuation:"Commas divide citation elements",placement:"Citation follows the quoted words"}},
  { id:"fit-correlation", skill:"Source-to-claim fit", eyebrow:"Evidence check", source:"Invented correlational survey · 310 graduate interns · one semester", prompt:"Which claim avoids turning an association into causation?", stem:"Survey responses linked planning habits and confidence", options:["Planning habits were associated with confidence among surveyed interns (Akande, 2021).","Planning habits caused every intern to become confident (Akande, 2021).","The survey proved planning habits always create confidence (Akande, 2021)."], answer:0, explanation:"A correlational survey can support an association, not a universal causal conclusion.", microscope:{author:"Akande",date:"2021",locator:"Not required",punctuation:"Citation form is complete",placement:"Citation supports the carefully bounded association"}},
  { id:"fit-qualitative", skill:"Source-to-claim fit", eyebrow:"Evidence check", source:"Invented interviews · 12 clinic coordinators in one city · 2020", prompt:"Which claim matches the qualitative sample?", stem:"Participants discussed communication during scheduling changes", options:["Several interviewed coordinators described advance notice as helpful (Doyle, 2020).","Advance notice improves scheduling in every clinic (Doyle, 2020).","All health workers require the same communication process (Doyle, 2020)."], answer:0, explanation:"The defensible claim names the interviewed group and reports what participants described without overgeneralizing.", microscope:{author:"Doyle",date:"2020",locator:"Not required",punctuation:"Citation is correctly formed",placement:"Citation follows the bounded interpretation"}},
  { id:"fit-review", skill:"Source-to-claim fit", eyebrow:"Evidence check", source:"Invented review · 18 studies of remote onboarding · mixed sectors", prompt:"Which claim reflects the scope of the review?", stem:"The review found mixed results across settings", options:["Remote onboarding works identically in all fields (Torres et al., 2024).","Across the reviewed studies, onboarding outcomes varied by setting and support (Torres et al., 2024).","The review proves remote work is superior (Torres et al., 2024)."], answer:1, explanation:"The fitting claim preserves the review’s mixed findings and scope instead of claiming certainty or uniform effects.", microscope:{author:"Torres et al.",date:"2024",locator:"Not required",punctuation:"Citation form is correct",placement:"Citation supports a scoped synthesis"}},
  { id:"paraphrase-locator", skill:"Optional locator", eyebrow:"Close paraphrase", source:"Amara Fields · 2023 · p. 61", prompt:"You want to help readers find a specific paraphrased idea. Which optional locator is correctly included?", stem:"Decision records are most useful when they capture the reason for a choice", options:["Decision records are most useful when they capture the reason for a choice (Fields, 2023, p. 61).","Decision records are most useful when they capture the reason for a choice (Fields p. 61, 2023).","Decision records are most useful when they capture the reason for a choice (p. 61)."], answer:0, explanation:"A page number is optional for a paraphrase but may be included after the year to aid retrieval.", microscope:{author:"Fields",date:"2023",locator:"Optional p. 61 aids retrieval",punctuation:"Commas separate the elements",placement:"Citation follows the paraphrase"}},
];

// Case packs are deliberately separate from game logic. Faculty can replace or
// extend this array with their own neutral cases while preserving the same shape.
const casePacks: { id: string; title: string; description: string; cases: CaseItem[] }[] = [
  {
    id: "neutral-foundations",
    title: "Neutral Foundations",
    description: "Thirty practical decisions using invented research metadata.",
    cases: [
      {
        id: "paraphrase",
        skill: "Paraphrase",
        eyebrow: "Briefing note",
        source: "Lena Morris · 2022 · Study of team reflection practices",
        prompt: "You restate the source’s general finding in your own words. Which sentence is ready to file?",
        stem: "Regular reflection can improve how project teams adjust their workflow",
        options: [
          "Regular reflection can improve how project teams adjust their workflow (Morris, 2022).",
          "Regular reflection can improve how project teams adjust their workflow (Morris p. 18).",
          "Regular reflection can improve how project teams adjust their workflow. (2022, Morris)",
        ],
        answer: 0,
        explanation: "A paraphrase needs author and year. A locator can help readers, but APA does not require one for a paraphrase.",
        microscope: { author: "Morris", date: "2022", locator: "Optional for this paraphrase", punctuation: "Comma separates author and year", placement: "Citation sits before the sentence period" },
      },
      {
        id: "quotation",
        skill: "Direct quotation",
        eyebrow: "Policy memo",
        source: "Omar Chen · 2021 · p. 47 · Report on public-service design",
        prompt: "You copy the source’s exact words. Choose the complete citation.",
        stem: "Small procedural changes can produce durable gains",
        options: [
          'Chen (2021) observed that “small procedural changes can produce durable gains” (p. 47).',
          'Chen (2021, p. 47) observed that “small procedural changes can produce durable gains.”',
          'Chen observed that “small procedural changes can produce durable gains” (2021).',
        ],
        answer: 0,
        explanation: "A direct quotation supplies author, year, and a locator. Here the author and year are narrative; the page follows the quotation.",
        microscope: { author: "Chen is part of the sentence", date: "2021 follows the narrative author", locator: "p. 47 identifies the quoted passage", punctuation: "The final period follows the closing citation", placement: "Page locator follows the quotation" },
      },
      {
        id: "paragraph",
        skill: "No page numbers",
        eyebrow: "Web brief",
        source: "Nadia Patel · 2024 · Web article without pages · paragraph 6",
        prompt: "The webpage has no page numbers. You quote one sentence. What locator works?",
        stem: "Trust grows when decisions are explained in plain language",
        options: [
          '“Trust grows when decisions are explained in plain language” (Patel, 2024, para. 6).',
          '“Trust grows when decisions are explained in plain language” (Patel, 2024, page unknown).',
          '“Trust grows when decisions are explained in plain language” (Patel, para. 6).',
        ],
        answer: 0,
        explanation: "For a quotation from an unpaginated work, use another locator that helps readers find the passage, such as a paragraph number.",
        microscope: { author: "Patel", date: "2024", locator: "para. 6 replaces a page number", punctuation: "Commas separate the citation elements", placement: "Citation comes immediately after the quotation" },
      },
      {
        id: "authors",
        skill: "Author count",
        eyebrow: "Literature scan",
        source: "Ana Ruiz, Ben Ito, and Maya Okafor · 2023",
        prompt: "This work has three authors. Which first citation is correctly condensed?",
        stem: "Peer feedback can sharpen professional judgment",
        options: [
          "Peer feedback can sharpen professional judgment (Ruiz, Ito, & Okafor, 2023).",
          "Peer feedback can sharpen professional judgment (Ruiz et al., 2023).",
          "Peer feedback can sharpen professional judgment (Ruiz and others 2023).",
        ],
        answer: 1,
        explanation: "For a work with three or more authors, use the first author’s surname followed by ‘et al.’ in every in-text citation.",
        microscope: { author: "Ruiz et al. signals three or more authors", date: "2023", locator: "Not required for this paraphrase", punctuation: "A period belongs in al.; a comma precedes the year", placement: "Parenthetical citation closes the claim" },
      },
      {
        id: "two-authors",
        skill: "Narrative form",
        eyebrow: "Program review",
        source: "Darius Bell and Mei Stone · 2020",
        prompt: "Make the authors part of the sentence. Which version uses narrative form?",
        stem: "The authors found that structured debriefs improved transfer",
        options: [
          "Bell and Stone (2020) found that structured debriefs improved transfer.",
          "Bell & Stone (2020) found that structured debriefs improved transfer.",
          "The authors found that structured debriefs improved transfer (Bell and Stone, 2020).",
        ],
        answer: 0,
        explanation: "In narrative prose, join two authors with ‘and.’ The ampersand is used when both names appear inside parentheses.",
        microscope: { author: "Bell and Stone are woven into the sentence", date: "2020 follows the author names", locator: "Not required for this paraphrase", punctuation: "No comma between narrative authors and year", placement: "Only the year is parenthetical" },
      },
      {
        id: "group-missing",
        skill: "Group author + no date",
        eyebrow: "Operations update",
        source: "Center for Applied Learning · no date",
        prompt: "A named organization authored the undated source. Choose the traceable citation.",
        stem: "Clear milestones can reduce coordination delays",
        options: [
          "Clear milestones can reduce coordination delays (Center for Applied Learning, n.d.).",
          "Clear milestones can reduce coordination delays (Anonymous, no date).",
          "Clear milestones can reduce coordination delays (Applied Learning, unknown).",
        ],
        answer: 0,
        explanation: "Treat the organization as the author and use ‘n.d.’ when no publication date is available.",
        microscope: { author: "The full group name is the author", date: "n.d. means no date", locator: "Not required for this paraphrase", punctuation: "Comma separates group author and date", placement: "Parenthetical citation precedes the sentence period" },
      },
      {
        id: "missing-author-multiple",
        skill: "Missing author + multiple sources",
        eyebrow: "Evidence synthesis",
        source: "“Designing Better Check-Ins” · 2021; Priya Shah · 2023",
        prompt: "Two sources support the same claim; the first has no author. Which citation handles both?",
        stem: "Brief check-ins can surface project risks early",
        options: [
          'Brief check-ins can surface project risks early (“Designing Better Check-Ins,” 2021; Shah, 2023).',
          "Brief check-ins can surface project risks early (No Author, 2021, Shah, 2023).",
          'Brief check-ins can surface project risks early (“Designing Better Check-Ins” & Shah, 2021–2023).',
        ],
        answer: 0,
        explanation: "When no author is identified, cite a shortened title and year. Separate distinct works in one parenthesis with a semicolon.",
        microscope: { author: "Shortened article title stands in for the missing author; Shah names the second", date: "Each source keeps its own year", locator: "Not needed for these paraphrases", punctuation: "Semicolon separates the two sources", placement: "Both sources share one parenthetical citation" },
      },
      {
        id: "claim-fit",
        skill: "Source-to-claim fit",
        eyebrow: "Evidence check",
        source: "Invented study: 42 staff members in one regional nonprofit completed a four-week pilot",
        prompt: "Which claim stays within what this source can support?",
        stem: "Match the strength of the claim to the evidence",
        options: [
          "Four weeks of check-ins permanently improve teamwork in every organization (Nguyen, 2022).",
          "In one small nonprofit pilot, participants reported clearer weekly priorities after four weeks (Nguyen, 2022).",
          "All professionals prefer weekly check-ins (Nguyen, 2022).",
        ],
        answer: 1,
        explanation: "The citation may be formatted correctly in every option, but only one claim reflects the source’s limited setting, sample, timeframe, and reported outcome.",
        microscope: { author: "Nguyen", date: "2022", locator: "Not required for this paraphrase", punctuation: "Author and year are correctly separated", placement: "The citation supports the bounded claim—not a universal conclusion" },
      },
      ...extraCases,
    ],
  },
];

export default function Home() {
  const pack = casePacks[0];
  const makeRotation = () => [...pack.cases].sort(() => Math.random() - 0.5).slice(0, 10);
  const [started, setStarted] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [activeCases, setActiveCases] = useState<CaseItem[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [showMicroscope, setShowMicroscope] = useState(false);
  const [optionOrder, setOptionOrder] = useState([0, 1, 2]);
  const current = activeCases[index];
  const finished = started && index >= activeCases.length;
  const score = results.filter(Boolean).length;
  const progress = finished ? 100 : Math.round((index / activeCases.length) * 100);
  const correct = selected === current?.answer;

  const parts = useMemo(() => current ? Object.entries(current.microscope) : [], [current]);

  useEffect(() => {
    const order = current?.options.map((_, i) => i) ?? [];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    setOptionOrder(order);
  }, [current]);

  function choose(option: number) {
    if (selected !== null) return;
    setSelected(option);
    setResults((r) => [...r, option === current.answer]);
    setShowMicroscope(true);
  }

  function next() {
    setSelected(null);
    setShowMicroscope(false);
    setIndex((i) => i + 1);
  }

  function restart() {
    setStarted(true);
    setActiveCases(makeRotation());
    setIndex(0);
    setSelected(null);
    setResults([]);
    setShowMicroscope(false);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#main" aria-label="Evidence Desk home">
          <span className="brandmark" aria-hidden="true">ED</span>
          <span><b>Evidence Desk</b><small>Civic Communication Lab</small></span>
        </a>
        {started && !finished && <span className="casecount">Case {index + 1} of {activeCases.length}</span>}
      </header>

      <div id="main" className="shell">
        {!started ? (
          <section className="welcome" aria-labelledby="welcome-title">
            <div className="kicker">APA 7 in-text citation practice</div>
            <h1 id="welcome-title">Citation decisions,<br /><em>not citation drills.</em></h1>
            <p className="lede">Practice making evidence traceable. Each session selects 10 cases from a rotating 30-case bank and shuffles every set of answers.</p>
            <div className="briefing">
              <div><span>01</span><p><b>Read the source card</b><br />Notice author, date, and location.</p></div>
              <div><span>02</span><p><b>Make the call</b><br />Choose the most defensible citation or claim.</p></div>
              <div><span>03</span><p><b>Use the Microscope</b><br />Inspect author, date, locator, punctuation, and placement.</p></div>
            </div>
            <div className="welcome-actions">
              <button className="primary" onClick={restart}>Start a session <span aria-hidden="true">→</span></button>
              <button className="how-toggle" aria-expanded={showHow} aria-controls="how-to-play" onClick={() => setShowHow(!showHow)}>How to play {showHow ? "−" : "+"}</button>
            </div>
            {showHow && <div className="how-panel" id="how-to-play">
              <h2>How a round works</h2>
              <ol>
                <li>Review the invented source metadata and the writing situation.</li>
                <li>Select one answer using a mouse, touch, or the keyboard.</li>
                <li>Read the immediate explanation, then open the Citation Microscope for a part-by-part view.</li>
                <li>Choose <b>Next case</b> to continue. Your session report appears after case 10.</li>
              </ol>
              <p>Feedback is instructional, not punitive. A missed decision simply reveals the supported answer and why it works.</p>
            </div>}
            <p className="note">Simplified instructional examples · APA 7 in-text citation only</p>
          </section>
        ) : finished ? (
          <section className="finish" aria-live="polite">
            <div className="seal" aria-hidden="true">✓</div>
            <div className="kicker">Desk cleared</div>
            <h1>{score} of {activeCases.length} decisions supported</h1>
            <p>{score === activeCases.length ? "Your citations kept every claim connected to its source." : "You completed the pack. The strongest habit is simpler than memorizing every edge case."}</p>
            <blockquote>“Make the evidence traceable.”</blockquote>
            <div className="finish-actions">
              <button className="primary" onClick={restart}>Review the case pack</button>
              <a className="secondary" href="https://apastyle.apa.org/style-grammar-guidelines/citations" target="_blank" rel="noreferrer">Visit official APA Style guidance ↗</a>
            </div>
          </section>
        ) : (
          <section className="game" aria-labelledby="case-title">
            <div className="progressrow">
              <span>{pack.title}</span>
              <div className="progress" role="progressbar" aria-label="Case pack progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></div>
              <span>{progress}%</span>
            </div>

            <div className="casegrid">
              <aside className="sourcecard" aria-label="Source metadata">
                <span className="tab">SOURCE CARD</span>
                <div className="sourceicon" aria-hidden="true">§</div>
                <p>{current.source}</p>
                <small>Invented metadata for instruction</small>
              </aside>

              <article className="decision">
                <div className="eyebrow">{current.eyebrow} <span>·</span> {current.skill}</div>
                <h1 id="case-title">Make the citation call.</h1>
                <p className="prompt">{current.prompt}</p>
                <div className="stem"><span>CLAIM</span>{current.stem}</div>
                <div className="options" role="group" aria-label="Citation choices">
                  {optionOrder.map((originalIndex, displayIndex) => {
                    const option = current.options[originalIndex];
                    const state = selected === null ? "" : originalIndex === current.answer ? "right" : originalIndex === selected ? "wrong" : "muted";
                    return <button key={option} className={`option ${state}`} onClick={() => choose(originalIndex)} disabled={selected !== null}>
                      <span className="letter">{String.fromCharCode(65 + displayIndex)}</span><span>{option}</span>
                      {state === "right" && <b className="resultmark" aria-label="Correct">✓</b>}
                      {state === "wrong" && <b className="resultmark" aria-label="Incorrect">×</b>}
                    </button>;
                  })}
                </div>

                {selected !== null && <div className={`feedback ${correct ? "correct" : "incorrect"}`} aria-live="polite">
                  <div><b>{correct ? "Decision supported" : "Take another look"}</b><p>{current.explanation}</p></div>
                  <button className="microbutton" aria-expanded={showMicroscope} onClick={() => setShowMicroscope(!showMicroscope)}>Citation microscope {showMicroscope ? "−" : "+"}</button>
                  {showMicroscope && <div className="microscope">
                    {parts.map(([label, value]) => <div key={label}><span>{label}</span><p>{value}</p></div>)}
                  </div>}
                  <button className="primary next" onClick={next}>{index === activeCases.length - 1 ? "See desk report" : "Next case"} <span aria-hidden="true">→</span></button>
                </div>}
              </article>
            </div>
          </section>
        )}
      </div>
      <footer><span>Evidence Desk · Neutral Foundations v1</span><span>Examples are simplified for practice. Consult <a href="https://apastyle.apa.org/style-grammar-guidelines/citations" target="_blank" rel="noreferrer">official APA Style guidance</a> for complete rules.</span></footer>
    </main>
  );
}
