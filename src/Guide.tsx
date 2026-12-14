import { balance as b, ranks, difficulties, type Game } from "./engine";
export function Guide({ g }: { g: Game }) {
  return (
    <section>
      <div>
        <h2>Your first day</h2>
        <p>
          Choose Market, compare price history and buy a few units. After a day, compare resale with what
          you paid. Use Held to see inventory. Compare any city or open a news story. Only local trades
          are available. Quotes change once per day. Charts keep the last 30 days. Tap a name for details
          and the health reference. All amounts are fictional credits.
        </p>
        <p>
          Only the first trade each day earns {b.tradeXP} XP. A new city earns 5, an encounter{" "}
          {b.encounterXP} and a day {b.dailyXP}. Each promotion adds 5 capacity, eight destinations and a
          larger team.
        </p>
        {ranks.map((r, i) => (
          <p key={r}>
            {r} · {Math.round(b.xp[i] * b.progress[difficulties.indexOf(g.difficulty)])} XP ·{" "}
            {b.maxHealth[i]} health · {b.staff[i]} staff
          </p>
        ))}
        <h2>Staying afloat</h2>
        <p>
          Net worth includes cash, bank, resale inventory and asset values less debt. Shortfalls draw
          from savings then add debt. Selling an asset costs 18% of its value. Below ₡800 in cash and
          savings you can work a shift. Dismiss staff to cut expenses.
        </p>
        <p>
          Trade volume raises heat. Each day cools it by up to {b.cooling}. Rest cools it further. Police
          and gang encounters can injure you. Accepting a police penalty protects your health but police
          will impose a sentence. At zero health a failed Second Chance ends the career. Reach day 250 to
          retire from Career.
        </p>
      </div>
    </section>
  );
}
