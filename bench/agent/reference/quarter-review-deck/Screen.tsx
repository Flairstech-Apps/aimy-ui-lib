import { LanesDeck, type LanesStory } from "@/components/lanes-deck"

const story: LanesStory = {
  cover: {
    kicker: "Sales Q3 review",
    title: "Reps got their day back, one month at a time.",
    sub: "What we learned each month, and what we did about it.",
    when: "July to September",
    notes: "Three months, three things we learned. Each one led to the next.",
  },
  moments: [
    {
      when: "July",
      chapter: "Data entry",
      figure: { value: 40, suffix: "%", means: "of a rep's day lost to data entry" },
      did: "Connected the CRM to the call recorder.",
      notes: "Measured over two weeks across all 30 reps. Calls now log themselves.",
    },
    {
      when: "August",
      chapter: "The pilot",
      figure: { value: 24, suffix: "%", means: "win rate in the pilot team, up from 18%" },
      did: "Rolled it out to every team.",
      notes: "The pilot team was 8 reps. The other teams switched over in the last week of August.",
    },
    {
      when: "September",
      chapter: "The holdouts",
      figure: { value: 9, suffix: "/30", means: "reps still logging calls by hand" },
      did: "Next: pairing each one with a lead in October.",
      notes: "Most of the nine said they didn't trust the recorder's notes yet. Pairing shows them it works.",
    },
  ],
  close: {
    title: "Book your",
    turn: "pairing session.",
    sub: "Leads have slots every afternoon in October.",
    action: { label: "Book a session", href: "/pairing" },
    notes: "Ask each lead to book their first session before they leave the room.",
  },
}

export default function Screen() {
  return <LanesDeck story={story} label="Sales Q3 review" />
}
