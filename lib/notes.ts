export type Note = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  paragraphs: string[];
};

export const notes: Note[] = [
  {
    slug: "deterministic-guards-not-model-confidence",
    title: "Deterministic guards, not model confidence",
    date: "30 December 2026",
    summary:
      "The safety rules in an AI system belong in code, where they can be tested — not in a prompt, where they can be talked around.",
    paragraphs: [
      "When I built my telecom ticket triage agent — a simulated engagement for a fictional ISP, on synthetic data — the most important design decision had nothing to do with the model. It was deciding which rules the model is not allowed to break.",
      "Two guards run in code, after classification, whoever or whatever did the classifying. If a ticket is categorised as an outage, its priority is forced to urgent. The model does not get a vote. And if confidence falls below 60%, or the category comes back unclear, or anything errored along the way, the ticket goes to a human and the customer-facing reply is a safe, general one — never a specific promise the system is unsure about.",
      "Why in code? Because a prompt is a request and code is enforcement. A model can ignore an instruction, misread it, or be persuaded out of it by a cleverly worded ticket. An if statement cannot be talked out of anything. It also behaves identically in tests, in CI, and at 3 a.m., which is when you actually need it.",
      "This separation is what makes the rest of the system safe to improve. The classifier sits behind a provider interface: an offline deterministic baseline by default, a Claude tool-use agent when an API key is configured. I can swap providers, tune thresholds, or rewrite the prompt, and the guards still hold. The system runs and is testable without the LLM at all. The LLM is a replaceable component, not the foundation.",
      "The guards also produce the metric I would watch first in production: the handoff rate. If the share of tickets sent to humans starts climbing, something upstream has changed — new ticket wording, a product launch, model drift — and I find out from a dashboard rather than from an angry support team. The false-urgent count is the companion budget: 15 in my evaluation set. Every false urgent spends a little of Network Operations' trust in the urgent flag, and trust, once spent, is slow to earn back.",
      "There is a testing dividend too. Guards are pure functions of the classifier's output, so they can be unit-tested exhaustively: every category, every confidence band, every error path. When an interviewer or a customer asks what happens when the model is wrong, the answer is not a hope — it is a test suite and an audit log entry showing the guard firing.",
      "None of this is glamorous. It is, however, the difference between a demo and a system a support team could rely on. Models are probabilistic; the rules around them should not be.",
    ],
  },
  {
    slug: "the-100-percent-clean-trap",
    title: "The 100%-clean trap: evaluating on messy tickets",
    date: "30 December 2026",
    summary:
      "A model that scores 100% on clean data has told you almost nothing. Score it on the mess, and report coverage next to accuracy so neither can be gamed.",
    paragraphs: [
      "Early in my ticket triage project — simulated customer, synthetic data, stated plainly on the case study — the first classifier scored 100%. On clean, well-written tickets, it was perfect. On messy, real-style tickets full of slang, typos and half-finished sentences, it scored about 50%. The 100% was the trap: it measured my test data, not the model.",
      "So the evaluation set became 113 deliberately hard tickets: 99 clear but awkwardly written, and 14 deliberately vague — the “it's not working again” tickets that real queues are full of. The set is fixed, so results are comparable across versions. A CI regression gate is designed to fail the build if key metrics regress — honestly, it is not wired up yet: there is no workflow file in the repo, so today the harness is run manually. Claiming otherwise would be exactly the kind of inflation this note argues against.",
      "The definitions matter as much as the data, and they must be reported together. My classical baseline — TF-IDF plus logistic regression, no LLM — gets the category right on 82 of 99 clear tickets (82.8%), below the 90% target I set. But that is the classifier's raw prediction, before the confidence threshold: it only auto-routes 42 of 99 tickets (42.4% coverage), correctly on 39 of those (92.9%). Counted end to end, with every handoff a miss, just 39 of 99 clear tickets (39.4%) are auto-routed correctly. Any one of those numbers alone can be gamed — accuracy by ignoring coverage, coverage by lowering the threshold, auto-route accuracy by refusing everything hard. Together they describe the real trade. It also catches all 30 outages in the set and sends 13 of the 14 vague tickets to a human, which is exactly where they belong.",
      "Publishing the below-target number is deliberate. A senior evaluation story is not “the model is great”; it is “here is the fixed set, here is how misses are counted, here is where it fails, and here is the gate that stops it getting worse.” The Claude agent in the same system is built but not yet scored, so no figures are claimed for it. An unscored agent with honest framing beats an invented benchmark every time.",
      "The same discipline applies to the headline metrics on my homepage. Percentages without scope are just adjectives with numbers attached, which is why the case study states the set size, the category split, and exactly how a miss is defined before it states any score.",
      "If you take one thing from this: make your eval set nastier than production, freeze it, define misses so they cannot be gamed, and publish the number even when it embarrasses you. Especially then.",
    ],
  },
  {
    slug: "shadow-assisted-auto-rollout-gates",
    title: "Shadow → assisted → auto: rollout gates, not launch dates",
    date: "30 December 2026",
    summary:
      "Automation should earn trust in stages, with a measurable gate between each one — and a way back.",
    paragraphs: [
      "The fastest way to kill an AI deployment is to switch it on for everyone at once. In my ticket triage case study — a simulated engagement, never run live — the rollout plan has three stages, and no stage is entered on enthusiasm. Each has a gate tied to targets agreed during discovery.",
      "Stage one is shadow mode. The system triages real tickets but takes no action; its decisions are compared against what human agents actually did. The gate to proceed: outage recall at or near 100% on live traffic, tagging accuracy trending toward the 90% target, and every disagreement reviewed and categorised. Shadow mode has a second, quieter benefit: it produces the first honestly labelled dataset from the real distribution, which no synthetic set can match.",
      "Stage two is assisted mode. The system routes and drafts, but a human approves before anything reaches the customer or the destination team — the review queue applied to everything. The gate: approval rates and edit distance on drafts show the system is right often enough that review is verification, not rework, and the false-urgent rate is low enough that the receiving team trusts the urgent flag.",
      "Stage three is auto-routing, per category. Categories graduate individually, starting where a wrong route is cheapest — billing and account questions — and only later approaching anything outage-adjacent. The deterministic outage guard stays at every stage. And graduation is reversible: any category can be demoted back to assisted mode if live metrics regress, with the audit log and tracing there to make that call quickly and defensibly.",
      "Notice what the gates have in common: none of them is a date, and none of them is a vibe. Each is a number agreed with the customer before the stage begins, measured on traffic the system did not choose. That is what makes the eventual auto-routing boring — and boring, in production, is the compliment.",
      "This is the forward-deployed pattern in miniature: start from the customer's operational pain, agree measurable targets, build the simplest thing that can be measured honestly, and let evaluation — not optimism, not a launch date — decide what gets automated next.",
    ],
  },
];
