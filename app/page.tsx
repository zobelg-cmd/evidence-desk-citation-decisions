"use client";

import { useMemo, useState } from "react";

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

// Case packs are deliberately separate from game logic. Faculty can replace or
// extend this array with their own neutral cases while preserving the same shape.
const casePacks: { id: string; title: string; description: string; cases: CaseItem[] }[] = [
  {
    id: "neutral-foundations",
    title: "Neutral Foundations",
    description: "Eight practical decisions using invented research metadata.",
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
    ],
  },
];

export default function Home() {
  const pack = casePacks[0];
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [showMicroscope, setShowMicroscope] = useState(false);
  const current = pack.cases[index];
  const finished = index >= pack.cases.length;
  const score = results.filter(Boolean).length;
  const progress = finished ? 100 : Math.round((index / pack.cases.length) * 100);
  const correct = selected === current?.answer;

  const parts = useMemo(() => current ? Object.entries(current.microscope) : [], [current]);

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
        {started && !finished && <span className="casecount">Case {index + 1} of {pack.cases.length}</span>}
      </header>

      <div id="main" className="shell">
        {!started ? (
          <section className="welcome" aria-labelledby="welcome-title">
            <div className="kicker">A 6–8 minute practice desk</div>
            <h1 id="welcome-title">Citation decisions,<br /><em>not citation drills.</em></h1>
            <p className="lede">Review a compact case file. Choose the citation move that makes the evidence easiest to trace.</p>
            <div className="briefing">
              <div><span>01</span><p><b>Read the source card</b><br />Notice author, date, and location.</p></div>
              <div><span>02</span><p><b>Make the call</b><br />Select the most defensible sentence.</p></div>
              <div><span>03</span><p><b>Inspect the citation</b><br />See what each part is doing.</p></div>
            </div>
            <button className="primary" onClick={() => setStarted(true)}>Open case pack <span aria-hidden="true">→</span></button>
            <p className="note">Simplified instructional examples · APA 7 in-text citation only</p>
          </section>
        ) : finished ? (
          <section className="finish" aria-live="polite">
            <div className="seal" aria-hidden="true">✓</div>
            <div className="kicker">Desk cleared</div>
            <h1>{score} of {pack.cases.length} decisions supported</h1>
            <p>{score === pack.cases.length ? "Your citations kept every claim connected to its source." : "You completed the pack. The strongest habit is simpler than memorizing every edge case."}</p>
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
                  {current.options.map((option, i) => {
                    const state = selected === null ? "" : i === current.answer ? "right" : i === selected ? "wrong" : "muted";
                    return <button key={option} className={`option ${state}`} onClick={() => choose(i)} disabled={selected !== null}>
                      <span className="letter">{String.fromCharCode(65 + i)}</span><span>{option}</span>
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
                  <button className="primary next" onClick={next}>{index === pack.cases.length - 1 ? "See desk report" : "Next case"} <span aria-hidden="true">→</span></button>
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
