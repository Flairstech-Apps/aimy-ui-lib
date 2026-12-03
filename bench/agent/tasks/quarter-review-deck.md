---
id: quarter-review-deck
type: new-screen
area: presentations
expect: [LanesDeck]
avoid:
  - pattern: "HorizonDeck|ChaptersDeck"
    why: a review of what was learned and done, period by period, is the two-lane deck
  - pattern: "aspect-video|aspect-\\[16/9\\]|className=\"slide|<Slide[\\s>]"
    why: slides are never laid out by hand
  - pattern: "<ul[\\s>]|<li[\\s>]"
    why: no lists on slides
---

Make the deck for the sales team's Q3 review, told month by month: in July reps lost 40% of their day
to data entry, so we connected the CRM to the call recorder; in August the win rate in the pilot team
rose from 18% to 24%, so we rolled it out to every team; in September 9 of 30 reps still logged calls by
hand, so we are pairing each with a lead in October. Close by asking the room to book their pairing
session.
