import { sources } from "./engine/benchmarks";
import { credit, rankXP, finalProgress, balance as b, ranks, difficulties, type Game } from "./engine";
export function Guide({ g, desktop }: { g: Game; desktop: boolean }) {
  return (
    <section>
      <div>
        <h2>Your first day</h2>
        <p>
          New careers start on Normal. Older saves keep their difficulty. Choose Market, compare price
          history and buy a few units. After a day, compare resale with what you paid. Use Held to see
          inventory. Focus the Market city selector and use ↑ or ↓ to compare prices. Gray cities require
          a higher rank for travel. Only local trades are available. Quotes change once per day. Charts
          keep the last 30 days. Tap a name for details and the health reference. All amounts are in US
          dollars.
        </p>
        <p>
          World news shows shortages that raise prices and cut supply, and surpluses that do the reverse.
          A local surplus can show a matching shortage and fare. Select either story to compare prices.
          Keep enough cash for the trip. Prices can change on the way. Look for a return trip on arrival.
          News favors places you can reach with your rank, cash and time. Staying in one city for several
          days makes local stories more likely. A shortage may affect something you hold. Check the
          resale price against what you paid. Select a story to see its price. The effects fade as the
          event ends. Prices can also swing across a city on quiet days. Open a chart to learn the
          typical local price and the full game range.
        </p>
        <p>
          Only the first trade each day earns {b.tradeXP} XP. A new city earns 5, a police or gang
          encounter {b.encounterXP} and a day {b.dailyXP}. Full repayments unlock capacity. Each
          promotion adds eight destinations and a larger team. Stock refreshes daily and increases with
          rank. Max Buy uses the smallest of what you can afford, free space and local stock.
        </p>
        {ranks.map((r, i) => (
          <p key={r}>
            {r} · {rankXP(difficulties.indexOf(g.difficulty), i)} XP · {b.maxHealth[i]} health ·{" "}
            {b.staff[i]} staff
          </p>
        ))}
        <p>{finalProgress(g)}</p>
        <h2>Encounters</h2>
        <p>
          From your third arrival in seven days, frequent travel adds 4, 6 and then at most 8 percentage
          points to the gang chance. These extra rivals are easy at every rank. Meeting them resets the
          count. Regular encounters still depend on heat.
        </p>
        <p>
          Choose a quick decision or a game. The timing slider is available everywhere. The 3D shooter
          requires a desktop with WebGL 2 and pays double for victory. Escapes pay no bonus. Each choice
          locks in when you start.
        </p>
        {desktop && (
          <p>
            Police, rivals and collectors pause the day. Choose a non-combat option before entering the
            block, or face the red diamonds with your cyan allies. Reach the green exit or clear all
            opponents. Use WASD to move, mouse or arrows to aim, click or Enter to fire, Space to jump
            and Shift to sprint. Reload is automatic. After five seconds without damage, health recovers
            to 60% at most. You leave with no more health than you brought in. Crew injuries in this
            match are temporary. Older saved encounters keep their original controls and injury rules.
            Escape or losing focus pauses play. Resume keeps your position. Reloading the page restarts
            an unfinished attempt from its saved setup. Conceding after confirmation counts as a loss.
          </p>
        )}
        <p>
          On the timing slider, start Strike and tap the meter as the marker crosses green. Gold gives a
          critical hit. Recover restores health and stamina. Crew assist lets an active ally take a turn.
          To escape, start Run and hit green twice in three tries. You have eight rounds to escape or
          empty the opponent’s resolve. Each completed round saves automatically.
        </p>
        <h2>Staying afloat</h2>
        <p>
          Net worth includes cash, bank, resale inventory and asset values less debt. Shortfalls draw
          from savings then add debt. Selling an asset costs 18% of its value. Below $800 in cash and
          savings you can earn ${b.work} per shift. Dismiss staff to cut expenses.
        </p>
        <p>
          The debt collector visits after {b.collectionGrace} days, then returns after 5, 3 and 2 days,
          then daily. Paying half during a visit reduces immediate risk. Negotiating risks a bigger
          injury if it fails. Only full repayment stops visits. Unpaid visits can end your career.
          Interest and unpaid expenses can push debt past ${credit(g).toLocaleString("en-US")}, blocking
          new loans. Use Repay in Assets.
        </p>
        <h2>Cost estimates</h2>
        <p>
          Travel shows local living costs and estimated fares. A work shift uses eight hours at the{" "}
          <a className="link" target="_blank" rel="noreferrer" href={sources.budget}>
            New York County living wage
          </a>
          . New recruits use two hours of pay from five occupation groups. Hospital care uses a{" "}
          <a className="link" target="_blank" rel="noreferrer" href={sources.hospital}>
            2017 US emergency department cost
          </a>{" "}
          of $530 per visit. Patient bills vary.
        </p>
        <p>Market prices, events and progression are fictional.</p>
        <p>
          Trade volume raises heat. Each day cools it by up to {b.cooling}. Rest cools it further. Police
          and gang encounters can injure you. Accepting a police penalty protects your health but police
          will impose a sentence. At zero health a failed Second Chance ends the career. After{" "}
          {b.retirementTurns} completed turns, you can retire from Career or keep playing. Day one starts
          at zero. Each travel day counts.
        </p>
      </div>
    </section>
  );
}
