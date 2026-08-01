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

const areaFor = (skill: string) => {
  if (/fit/i.test(skill)) return "Matching claims to evidence";
  if (/quote|locator|page/i.test(skill)) return "Quotations and locators";
  if (/multiple/i.test(skill)) return "Citing multiple sources";
  if (/narrative|parenthetical|punctuation/i.test(skill)) return "Citation form and placement";
  return "Authors and dates";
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

const expandedCases: CaseItem[] = [
  {id:"paraphrase-owens",skill:"Paraphrase",eyebrow:"Field report",source:"Celeste Owens · 2021 · workforce learning study",prompt:"Which option correctly credits this paraphrased finding?",stem:"Short planning pauses helped teams notice changing constraints",options:["Short planning pauses helped teams notice changing constraints (Owens, 2021).","Short planning pauses helped teams notice changing constraints (Owens, p. 7).","Short planning pauses helped teams notice changing constraints (2021 Owens)."],answer:0,explanation:"A paraphrase includes author and year; a locator is optional.",microscope:{author:"Owens",date:"2021",locator:"Optional",punctuation:"Comma separates author and year",placement:"Citation precedes the period"}},
  {id:"quote-ibrahim",skill:"Direct quotation",eyebrow:"Leadership note",source:"Samir Ibrahim · 2024 · p. 105",prompt:"Choose the traceable direct quotation.",stem:"Useful feedback points toward a next move",options:['“Useful feedback points toward a next move” (Ibrahim, 2024, p. 105).','“Useful feedback points toward a next move” (Ibrahim, 2024).','“Useful feedback points toward a next move” (p. 105).'],answer:0,explanation:"Direct quotations require author, year, and a locator.",microscope:{author:"Ibrahim",date:"2024",locator:"p. 105",punctuation:"Commas separate elements",placement:"Citation follows the quotation"}},
  {id:"quote-section",skill:"Unpaginated quotation",eyebrow:"Digital brief",source:"June Harper · 2022 · web report · section “Building Alignment” · paragraph 3",prompt:"Which citation gives readers the strongest route to the passage?",stem:"Alignment begins with visible assumptions",options:['“Alignment begins with visible assumptions” (Harper, 2022, “Building Alignment” section, para. 3).','“Alignment begins with visible assumptions” (Harper, 2022, online).','“Alignment begins with visible assumptions” (Harper, para. 3).'],answer:0,explanation:"For an unpaginated quotation, a section heading and paragraph number can help readers locate the passage.",microscope:{author:"Harper",date:"2022",locator:"Section plus para. 3",punctuation:"Commas divide elements",placement:"Detailed locator follows quotation"}},
  {id:"narrative-year",skill:"Narrative citation",eyebrow:"Review note",source:"Pavel Novak · 2020",prompt:"Which sentence uses narrative form correctly?",stem:"The analysis identified trust as a condition for candid review",options:["Novak (2020) identified trust as a condition for candid review.","Novak, 2020 identified trust as a condition for candid review.","Novak identified trust (2020) as a condition for candid review."],answer:0,explanation:"In narrative form, the year immediately follows the author name in parentheses.",microscope:{author:"Novak is narrative",date:"2020 follows Novak",locator:"Not required",punctuation:"Year is parenthetical",placement:"Author and year introduce the finding"}},
  {id:"parenthetical-two",skill:"Two authors",eyebrow:"Evidence memo",source:"Laila Brooks and Ken Wu · 2019",prompt:"Which parenthetical form is correct?",stem:"Role clarity was associated with smoother project launches",options:["Role clarity was associated with smoother project launches (Brooks & Wu, 2019).","Role clarity was associated with smoother project launches (Brooks and Wu 2019).","Role clarity was associated with smoother project launches (Brooks et al., 2019)."],answer:0,explanation:"A parenthetical citation names both authors with an ampersand and includes the year.",microscope:{author:"Brooks & Wu",date:"2019",locator:"Not required",punctuation:"Ampersand joins authors; comma precedes year",placement:"Citation follows claim"}},
  {id:"narrative-three-quote",skill:"Three authors + quote",eyebrow:"Seminar response",source:"Yara Ali, Devon King, and Mo Chen · 2023 · p. 72",prompt:"Which narrative quotation is complete?",stem:"The authors call reflection a shared responsibility",options:['Ali et al. (2023) called reflection “a shared responsibility” (p. 72).','Ali, King, and Chen (2023) called reflection “a shared responsibility” (p. 72).','Ali et al. called reflection “a shared responsibility” (2023).'],answer:0,explanation:"For three authors, use first author plus ‘et al.’; a direct quotation also needs the page.",microscope:{author:"Ali et al.",date:"2023",locator:"p. 72",punctuation:"Period follows locator",placement:"Author/date introduce; page closes"}},
  {id:"group-quote",skill:"Group author + quote",eyebrow:"Standards review",source:"Collaborative Practice Network · 2020 · p. 11",prompt:"Choose the complete quotation citation.",stem:"Consistency should support judgment, not replace it",options:['The Collaborative Practice Network (2020) states that “consistency should support judgment, not replace it” (p. 11).','The Collaborative Practice Network states that “consistency should support judgment, not replace it” (2020).','“Consistency should support judgment, not replace it” (CPN, p. 11).'],answer:0,explanation:"The group is the narrative author; the year follows it and the page follows the quotation.",microscope:{author:"Full group name",date:"2020",locator:"p. 11",punctuation:"Final period follows locator",placement:"Group/date introduce quote"}},
  {id:"group-nodate-quote",skill:"Group author + no date",eyebrow:"Guidance note",source:"Center for Ethical Practice · no date · paragraph 12",prompt:"Which option correctly cites the quotation?",stem:"Document the reason, not only the result",options:['“Document the reason, not only the result” (Center for Ethical Practice, n.d., para. 12).','“Document the reason, not only the result” (Center for Ethical Practice, para. 12).','“Document the reason, not only the result” (Anonymous, n.d.).'],answer:0,explanation:"Use the group as author, ‘n.d.’ for no date, and a paragraph locator for the quotation.",microscope:{author:"Center for Ethical Practice",date:"n.d.",locator:"para. 12",punctuation:"Commas separate elements",placement:"Citation follows quotation"}},
  {id:"noauthor-book",skill:"Missing author",eyebrow:"Reading synthesis",source:"Book title: Adaptive Teams · 2018 · no author",prompt:"Which parenthetical citation represents the authorless book?",stem:"Adaptation depends on noticing weak signals",options:["Adaptation depends on noticing weak signals (Adaptive Teams, 2018).",'Adaptation depends on noticing weak signals (“Adaptive Teams,” 2018).',"Adaptation depends on noticing weak signals (Anonymous, 2018)."],answer:0,explanation:"For an authorless book, the title occupies the author position; book titles are italicized in formatted prose rather than placed in quotation marks.",microscope:{author:"Book title replaces author",date:"2018",locator:"Not required",punctuation:"Comma separates title and year",placement:"Title/year follow claim"}},
  {id:"nodate-narrative",skill:"Missing date narrative",eyebrow:"Resource scan",source:"Emery Quinn · no publication date",prompt:"Which narrative citation handles the missing date?",stem:"The author recommends testing assumptions early",options:["Quinn (n.d.) recommends testing assumptions early.","Quinn (no date) recommends testing assumptions early.","Quinn recommends testing assumptions early (unknown)."],answer:0,explanation:"In narrative form, ‘n.d.’ occupies the parenthetical date position after the author.",microscope:{author:"Quinn",date:"n.d.",locator:"Not required",punctuation:"n.d. includes periods",placement:"Date follows narrative author"}},
  {id:"multiple-order",skill:"Multiple sources",eyebrow:"Synthesis note",source:"Zane Frost · 2020; Aria James · 2022",prompt:"Which grouped citation follows alphabetical order?",stem:"Visible criteria can make review discussions more focused",options:["Visible criteria can make review discussions more focused (James, 2022; Frost, 2020).","Visible criteria can make review discussions more focused (Frost, 2020; James, 2022).","Visible criteria can make review discussions more focused (Frost & James, 2020, 2022)."],answer:1,explanation:"Different works in one parenthesis are ordered alphabetically and separated with a semicolon.",microscope:{author:"Frost precedes James",date:"Each author keeps its year",locator:"Not required",punctuation:"Semicolon separates sources",placement:"Sources share one citation"}},
  {id:"multiple-narrative",skill:"Multiple sources",eyebrow:"Literature bridge",source:"Noah Gray · 2021; Aisha Mendez · 2024",prompt:"Which sentence clearly attributes two related findings?",stem:"The sources address different parts of the same topic",options:["Gray (2021) examined meeting structure, while Mendez (2024) studied follow-up practices.","Gray and Mendez (2021, 2024) examined meeting structure and follow-up.","Gray (2021; Mendez, 2024) examined both topics."],answer:0,explanation:"Separate narrative citations can clearly connect each author and year to a distinct finding.",microscope:{author:"Gray; Mendez",date:"Each author has its own year",locator:"Not required",punctuation:"Comma separates the clauses",placement:"Each citation sits beside its finding"}},
  {id:"quote-two-auth-parenthetical",skill:"Two authors + quote",eyebrow:"Course analysis",source:"Gia Long and Remy Shaw · 2022 · p. 39",prompt:"Choose the correct parenthetical quotation.",stem:"Preparation creates room for improvisation",options:['“Preparation creates room for improvisation” (Long & Shaw, 2022, p. 39).','“Preparation creates room for improvisation” (Long and Shaw, 2022, p. 39).','“Preparation creates room for improvisation” (Long et al., 2022).'],answer:0,explanation:"Inside parentheses, two authors are joined with an ampersand; the page identifies the quotation.",microscope:{author:"Long & Shaw",date:"2022",locator:"p. 39",punctuation:"Commas divide elements",placement:"Citation follows quote"}},
  {id:"paraphrase-narrative-locator",skill:"Narrative paraphrase",eyebrow:"Close reading",source:"Tessa Moon · 2021 · p. 54",prompt:"Which narrative paraphrase includes a helpful optional locator?",stem:"The source describes documentation as organizational memory",options:["Moon (2021) describes documentation as organizational memory (p. 54).","Moon (p. 54) describes documentation as organizational memory (2021).","Moon describes documentation as organizational memory (p. 54)."],answer:0,explanation:"For a narrative paraphrase, the year follows the author; an optional page can follow the specific idea.",microscope:{author:"Moon",date:"2021",locator:"Optional p. 54",punctuation:"Locator is separately parenthetical",placement:"Date introduces; page follows idea"}},
  {id:"fit-experiment",skill:"Source-to-claim fit",eyebrow:"Evidence check",source:"Invented randomized trial · 84 adult learners · six weeks",prompt:"Which claim fits the experimental evidence without overgeneralizing?",stem:"Participants used either guided or unguided practice",options:["In this six-week study, guided-practice participants improved more on the measured task (Vega, 2023).","Guided practice guarantees lifelong expertise for everyone (Vega, 2023).","All graduate programs must use guided practice (Vega, 2023)."],answer:0,explanation:"The supported claim names the study timeframe, comparison, and measured outcome without making a universal claim.",microscope:{author:"Vega",date:"2023",locator:"Not required",punctuation:"Citation is complete",placement:"Citation supports bounded result"}},
  {id:"fit-case-study",skill:"Source-to-claim fit",eyebrow:"Evidence check",source:"Invented case study · one municipal department · 14-month change project",prompt:"Which claim respects the case-study design?",stem:"The report documents one organization’s transition",options:["The case illustrates how one department adapted its review process over 14 months (Khan, 2020).","The case proves every municipality should use the same process (Khan, 2020).","All departments adapt in exactly 14 months (Khan, 2020)."],answer:0,explanation:"A single case can illustrate what occurred in that setting, not establish a universal rule.",microscope:{author:"Khan",date:"2020",locator:"Not required",punctuation:"Citation is complete",placement:"Citation supports an illustrative claim"}},
  {id:"fit-sample",skill:"Source-to-claim fit",eyebrow:"Evidence check",source:"Invented survey · 57 volunteer coordinators · response rate 38%",prompt:"Which wording acknowledges the sample and response limits?",stem:"Respondents rated several communication tools",options:["Among respondents, shared dashboards received the highest average usefulness rating (Lin, 2022).","All volunteer coordinators consider dashboards best (Lin, 2022).","The survey proves dashboards are objectively superior (Lin, 2022)."],answer:0,explanation:"The accurate claim refers to respondents and the measured rating rather than all coordinators.",microscope:{author:"Lin",date:"2022",locator:"Not required",punctuation:"Citation is complete",placement:"Citation follows scoped result"}},
  {id:"punctuation-parenthetical",skill:"Citation punctuation",eyebrow:"Copy edit",source:"Diego Solis · 2019",prompt:"Which sentence places its parenthetical citation correctly?",stem:"Review schedules work best when expectations are explicit",options:["Review schedules work best when expectations are explicit (Solis, 2019).","Review schedules work best when expectations are explicit. (Solis, 2019)","Review schedules work best when expectations are explicit, (Solis 2019)."],answer:0,explanation:"The citation is part of the sentence and appears before the final period.",microscope:{author:"Solis",date:"2019",locator:"Not required",punctuation:"Period follows closing parenthesis",placement:"Citation remains inside sentence"}},
  {id:"author-date-order",skill:"Author + date",eyebrow:"Copy edit",source:"Hana Pierce · 2024",prompt:"Which parenthetical citation uses the standard element order?",stem:"Clear thresholds can reduce inconsistent judgments",options:["Clear thresholds can reduce inconsistent judgments (Pierce, 2024).","Clear thresholds can reduce inconsistent judgments (2024, Pierce).","Clear thresholds can reduce inconsistent judgments (Pierce 2024, author)."],answer:0,explanation:"A standard parenthetical author-date citation places author before year with a comma between them.",microscope:{author:"Pierce comes first",date:"2024 comes second",locator:"Not required",punctuation:"Comma separates author and year",placement:"Citation follows supported claim"}},
  {id:"quotation-nodate",skill:"Quotation + no date",eyebrow:"Web analysis",source:"Micah Rose · no date · paragraph 4",prompt:"Choose the complete quotation citation.",stem:"A useful record preserves the path to a decision",options:['“A useful record preserves the path to a decision” (Rose, n.d., para. 4).','“A useful record preserves the path to a decision” (Rose, para. 4).','“A useful record preserves the path to a decision” (n.d., para. 4).'],answer:0,explanation:"The citation includes author, ‘n.d.’ for the unavailable date, and the paragraph locator.",microscope:{author:"Rose",date:"n.d.",locator:"para. 4",punctuation:"Commas separate elements",placement:"Citation follows quotation"}},
];

// Case packs are deliberately separate from game logic. Faculty can replace or
// extend this array with their own neutral cases while preserving the same shape.
const casePacks: { id: string; title: string; description: string; cases: CaseItem[] }[] = [
  {
    id: "neutral-foundations",
    title: "Neutral Foundations",
    description: "Fifty practical decisions using invented research metadata.",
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
      ...expandedCases,
    ],
  },
];

export default function Home() {
  const pack = casePacks[0];
  const [sessionSize, setSessionSize] = useState(10);
  const makeSession = () => [...pack.cases].sort(() => Math.random() - 0.5).slice(0, sessionSize);
  const [started, setStarted] = useState(false);
  const [showHow, setShowHow] = useState(false);
  const [activeCases, setActiveCases] = useState<CaseItem[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [showMicroscope, setShowMicroscope] = useState(false);
  const [pdfStatus, setPdfStatus] = useState("");
  const [optionOrder, setOptionOrder] = useState([0, 1, 2]);
  const current = activeCases[index];
  const finished = started && index >= activeCases.length;
  const score = results.filter(Boolean).length;
  const progress = finished ? 100 : Math.round((index / activeCases.length) * 100);
  const correct = selected === current?.answer;

  const parts = useMemo(() => current ? Object.entries(current.microscope) : [], [current]);
  const outcome = useMemo(() => {
    const areas = new Map<string, { right: number; total: number }>();
    results.forEach((right, i) => {
      const area = areaFor(activeCases[i]?.skill ?? "");
      const value = areas.get(area) ?? { right: 0, total: 0 };
      value.total += 1;
      if (right) value.right += 1;
      areas.set(area, value);
    });
    const ranked = [...areas.entries()].map(([area, value]) => ({ area, ...value, rate: value.right / value.total })).sort((a, b) => b.rate - a.rate);
    const strengths = ranked.filter((item) => item.rate >= .75).slice(0, 3);
    if (!strengths.length && ranked.length) strengths.push(ranked[0]);
    const opportunities = ranked.filter((item) => item.rate < .75 && !strengths.includes(item)).sort((a, b) => a.rate - b.rate).slice(0, 3);
    const nextStep = opportunities.length
      ? `Try two more examples focused on ${opportunities[0].area.toLowerCase()}, then explain each citation part aloud.`
      : "Try another mixed session and explain one citation decision aloud before revealing the feedback.";
    return { strengths, opportunities, nextStep };
  }, [results, activeCases]);

  async function downloadSummary() {
    setPdfStatus("Preparing your PDF…");
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 54;
    let y = 58;
    doc.setProperties({ title: "Evidence Desk Practice Snapshot", subject: "APA 7 in-text citation practice summary", author: "Evidence Desk" });
    doc.setLanguage("en-US");
    doc.viewerPreferences({ DisplayDocTitle: true, FitWindow: true });
    doc.setFillColor(41, 77, 62); doc.rect(0, 0, 612, 92, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.text("Evidence Desk", margin, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text("APA 7 in-text citation practice snapshot", margin, y + 20);
    y = 128; doc.setTextColor(24, 34, 31); doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text("Session overview", margin, y);
    y += 24; doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text(`${activeCases.length}-case session  |  ${score} decisions supported`, margin, y);
    y += 18; doc.setTextColor(80, 88, 84); doc.text("This is a practice snapshot, not a grade.", margin, y);
    const section = (title: string, lines: string[]) => {
      y += 38; doc.setTextColor(41, 77, 62); doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.text(title, margin, y);
      y += 20; doc.setTextColor(24, 34, 31); doc.setFont("helvetica", "normal"); doc.setFontSize(11);
      lines.forEach((line) => { const wrapped = doc.splitTextToSize(`- ${line}`, 500); doc.text(wrapped, margin, y); y += wrapped.length * 15 + 5; });
    };
    section("Areas handled confidently", outcome.strengths.map((item) => `${item.area} (${item.right} of ${item.total} supported)`));
    section("Supportive practice opportunities", outcome.opportunities.length ? outcome.opportunities.map((item) => `${item.area}: revisit the feedback from this session and try another example.`) : ["Keep extending your range with a new mixed selection of cases."]);
    section("A useful next step", [outcome.nextStep]);
    y += 28; doc.setDrawColor(203, 201, 191); doc.line(margin, y, 558, y); y += 22;
    doc.setTextColor(41, 77, 62); doc.setFont("helvetica", "bolditalic"); doc.setFontSize(13); doc.text("Make the evidence traceable.", margin, y);
    doc.setTextColor(100, 108, 104); doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text("Generated locally in your browser. No learner results were stored.", margin, 744);
    doc.save("evidence-desk-practice-snapshot.pdf");
    setPdfStatus("PDF downloaded. Your results were not retained.");
  }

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
    setActiveCases(makeSession());
    setIndex(0);
    setSelected(null);
    setResults([]);
    setShowMicroscope(false);
    setPdfStatus("");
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
            <p className="lede">Practice making evidence traceable. Choose a session length, then receive a unique mixed selection from a 50-case bank. Every case shuffles its answer choices.</p>
            <div className="briefing">
              <div><span>01</span><p><b>Read the source card</b><br />Notice author, date, and location.</p></div>
              <div><span>02</span><p><b>Make the call</b><br />Choose the most defensible citation or claim.</p></div>
              <div><span>03</span><p><b>Use the Microscope</b><br />Inspect author, date, locator, punctuation, and placement.</p></div>
            </div>
            <fieldset className="session-picker">
              <legend>Choose a session length</legend>
              <div>{[10, 15, 20, 30].map((size) => <label key={size} className={sessionSize === size ? "selected" : ""}><input type="radio" name="session-size" value={size} checked={sessionSize === size} onChange={() => setSessionSize(size)} /><span>{size} cases</span></label>)}</div>
            </fieldset>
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
                <li>Choose <b>Next case</b> to continue. Your practice snapshot appears after your selected number of cases.</li>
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
            <p>{score === activeCases.length ? "Your citations kept every claim connected to its source." : "You completed your selected session. This feedback is a practice snapshot, not a grade."}</p>
            <div className="outcome-grid">
              <section><h2>Areas handled confidently</h2><ul>{outcome.strengths.map((item) => <li key={item.area}><b>{item.area}</b><span>{item.right} of {item.total} supported</span></li>)}</ul></section>
              <section><h2>Supportive practice opportunities</h2><ul>{outcome.opportunities.length ? outcome.opportunities.map((item) => <li key={item.area}><b>{item.area}</b><span>Revisit the feedback and try another example.</span></li>) : <li><b>Keep extending your range</b><span>A new session will draw a different mix.</span></li>}</ul></section>
            </div>
            <div className="next-step"><span>Suggested next step</span><p>{outcome.nextStep}</p></div>
            <blockquote>“Make the evidence traceable.”</blockquote>
            <div className="finish-actions">
              <button className="primary" onClick={restart}>Start another session</button>
              <button className="secondary" onClick={downloadSummary}>Download PDF summary</button>
              <a className="secondary" href="https://apastyle.apa.org/style-grammar-guidelines/citations" target="_blank" rel="noreferrer">Visit official APA Style guidance ↗</a>
            </div>
            {pdfStatus && <p className="pdf-status" role="status">{pdfStatus}</p>}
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
