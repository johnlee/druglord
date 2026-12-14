import type { Game, Encounter } from "./types";
import { cities } from "./data";
type Story = [string, string, string, number];
export const stories: Story[] = [
  [
    "After hours",
    "A neighborhood clinic lost its lease overnight. A tiny crowd waits outside with folding chairs.",
    "Fund a month of rent",
    200,
  ],
  [
    "The short list",
    "A columnist wants testimony for a series on fractured families.",
    "Back the reporting",
    140,
  ],
  [
    "Black tide",
    "Floodwaters have stranded an entire district. Community kitchens need volunteers.",
    "Send food",
    230,
  ],
  [
    "A dark stage",
    "Workers walked out on the eve of a sold-out benefit. Their wages never arrived.",
    "Cover wages",
    260,
  ],
  [
    "First light",
    "A recovery group is searching for a quiet place to meet before sunrise.",
    "Keep the hall open",
    95,
  ],
  [
    "Empty desks",
    "The school counselor has left. A parent group is trying to fund a replacement.",
    "Contribute",
    190,
  ],
  [
    "Red line",
    "The exchange froze. A nervous accountant is offering a stake in a new index.",
    "Take a stake",
    240,
  ],
  [
    "Final edition",
    "A local paper may close this weekend. Its editors are offering a small share.",
    "Join the buyout",
    280,
  ],
  ["Static", "An independent radio station needs investors after a long blackout.", "Buy a share", 165],
  ["Paper moon", "An art fair has lost a major sponsor days before opening.", "Sponsor the fair", 200],
  [
    "Last picture show",
    "A theater owner offers you a cut of an uncertain opening night.",
    "Buy in",
    145,
  ],
  ["The vote", "An early election has left the city development fund in limbo.", "Bridge the gap", 310],
  [
    "Two chairs",
    "Rival delegates have walked out on talks. Both blame your closest contact.",
    "Host another meeting",
    160,
  ],
  [
    "Bad blood",
    "A friend shared private letters with a rival. Everyone is waiting for your reaction.",
    "Offer reconciliation",
    110,
  ],
  [
    "The missing envelope",
    "A robbery left the neighborhood association penniless. Suspicion falls on an old friend.",
    "Replace the funds",
    235,
  ],
  [
    "The walkout",
    "Your partners accuse each other of playing favorites. The room goes quiet.",
    "Fund mediation",
    170,
  ],
  [
    "Double booking",
    "A rival delegation has claimed the same conference room.",
    "Find a second venue",
    125,
  ],
  ["One more call", "An old acquaintance asks for help with a family emergency.", "Offer help", 130],
  [
    "A borrowed name",
    "A former partner has been using your name to win favors.",
    "Request arbitration",
    260,
  ],
  [
    "Borderless",
    "An overseas summit collapsed. Friendships built over decades are dissolving.",
    "Reopen talks",
    360,
  ],
  ["Cold shoulder", "A new coalition demands an apology for an old slight.", "Make amends", 195],
  [
    "A quiet exit",
    "One of your first supporters is retiring under a cloud of rumors.",
    "Arrange a farewell",
    150,
  ],
  [
    "Under glass",
    "A profile of your rise has drawn criticism from former allies.",
    "Offer a public reply",
    240,
  ],
  ["Crown of ash", "A leadership dispute threatens to divide the council.", "Back a compromise", 480],
];
export const legal = stories.length;
export const alternatives = [
  "Volunteer a shift · −5 health, +6 community",
  "Give a public statement · +4 reputation, +4 heat",
  "Lend your team · +6 community, −3 staff loyalty",
  "Use your standing · −3 influence, +10 loyalty",
  "Ask for a vote · risk losing local trust",
  "Take responsibility · −3 reputation, +4 community, +6 loyalty",
];

export function encounter(g: Game, id: number, npc: number): Encounter {
  const n = g.npcs[npc];
  const intro =
    n.name +
    (n.history.length
      ? n.loyalty < 40
        ? " sounds guarded after your last decision. "
        : n.loyalty >= 80
          ? " trusts your judgment after your last meeting. "
          : " remembers your last conversation. "
      : " calls from " + cities[g.city].name + ". ");
  if (id === legal)
    return {
      id,
      npc,
      title: "Meridian Commission",
      description:
        "The fictional international commission opened an investigation. Accept a financial penalty and a record, or risk a hearing.",
      choices: [
        { label: "Accept penalty · 12% liquid funds, −15 heat" },
        { label: "Hearing · risk arrest and forfeiture" },
      ],
    };
  if (id > legal)
    return {
      id,
      npc,
      title: "The reply",
      description: intro + "Your backing paid off. A surplus is waiting for your decision.",
      choices: [
        { label: "Return funds · +8 community, +4 influence" },
        { label: "Collect dividend · +420 cash" },
      ],
    };
  const [title, body, label, cost] = stories[id];
  return {
    id,
    npc,
    title,
    description: intro + body,
    choices: [
      {
        label: label + " · −" + cost + " credits, possible dividend",
        ...(g.cash < cost ? { disabled: "Insufficient cash" } : {}),
      },
      {
        label: "Call in a favor · +4 influence",
        ...(g.reputation < 20 ? { disabled: "Requires 20 reputation" } : {}),
      },
      {
        label: alternatives[id % 6],
        disabled: [
          g.health <= 5 ? "Requires more than 5 health" : undefined,
          undefined,
          !g.npcs.some((x) => x.hired) ? "Requires staff" : undefined,
          g.influence < 3 ? "Requires 3 influence" : undefined,
          undefined,
          g.reputation < 3 ? "Requires 3 reputation" : undefined,
        ][id % 6],
      },
      { label: "Step back · −2 loyalty, −1 community" + (id >= 12 ? ", injury risk" : "") },
    ],
  };
}
