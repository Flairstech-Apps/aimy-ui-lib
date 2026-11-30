<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI rules: Presentations

Presentations:

- For a whole presentation, follow the `aimy-ui-presentations` skill (https://aimy-ui-lib.aimy.flairstech.com/skills/aimy-ui-presentations/SKILL.md).
- Pick the deck by how the content is organised. By time: `HorizonDeck` (a story told to a room: launches, all-hands) or `LanesDeck` (what we learned and did, period by period: reviews, retrospectives, updates); pass a cover, two to seven moments in time order (five reads best), a close. By topic: `ChaptersDeck` (proposals, plans, pitches, trainings, a review of one subject, anything ending in a decision); pass a cover, two to five parts each with one to five slides (statement, points, figures, compare, quote, choice), a close. Never lay slides out by hand, and never make a deck of something meant to be read alone.
- Tell it as a sequence of events: each moment is something that happened to someone, leading to the next (the problem, what we did, what changed, what comes next), past tense for what happened and future for what's next. Titles are events ("Reps lost 40% of their day to data entry"), not topics ("Data entry overhead"). Keep it plain: no "once upon a time", "journey", hype or invented drama.
- Each moment has a chapter of one to three words. `when` is a real date or period; leave it out rather than invent one. In the lanes, `did` is what was actually done, or "Next: …".
- A figure is the number as it is (`92.5`, `1240`), its unit in `prefix` or `suffix` ("$", "%", "M", "/5"), and `means`: what it counts and what it is against. A figure replaces the title (horizon) or learned (lanes); don't pass both.
- No lists on slides: three things that each matter are three moments; the rest is one sentence or the notes. The close has one action; a second ask goes in its sub.
- Give every slide `notes`: what the presenter says and the detail you cut. They show only in the speaker view.
- In Chapters, slide titles are their point ("Agents spend a third of every call looking for the answer"), parts are short topic names (the agenda), points are two or three never four, and a choice is two options with one recommended.
- Nothing in a deck is ever truncated: no ellipsis, no line clamp, no hidden overflow. Words wrap, and what is too long is set smaller to fit and reported, so you cut it.
- `deckProblems(story, kind)` (or `chaptersProblems(story)`) must return nothing, and the deck must log no `AiMY deck` warnings. Fix them by cutting words, never by CSS.
