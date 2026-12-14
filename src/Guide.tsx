import { ranks, threats, balance, type Game } from "./engine";
export function Guide({ g }: { g: Game }) {
  return (
    <section>
      <details>
        <summary>How to play · attributes & consequences</summary>
        <h2>Your first turn</h2>
        <p>
          Open the market and select a row. Compare the price with the lower resale quote. Buy with cash,
          then advance time or travel. Sell from Inventory when the resale value suits you. Quotes,
          pressure and currencies are invented. All transfers use game credits.
        </p>
        <h2>Money & time</h2>
        <p>
          Inventory units occupy capacity. A day charges local costs, staff, rank and upkeep, offset by
          income. Excess wealth has an additional cost. The bank covers cash shortfalls before debt
          rises. Interest compounds daily. Net worth counts cash, bank, resale inventory and current
          asset values less debt. Disposing of an asset costs 18% of its value.
        </p>
        <p>
          The day counter includes today. Finish settles the last day. Meet all selected goals to win.
          Retire from Statistics for a legacy report.
        </p>
        <h2>Standing</h2>
        <p>
          Reputation unlocks favors and contributes to scrutiny. Influence measures your reach for
          campaign goals. Support a faction to improve its trust and influence your contacts. Its rival
          will remember. Community impact records your choices.
        </p>
        <p>
          XP opens eight more cities per promotion, expands capacity, unlocks staff and assets, and
          grants two skill points. Spend them in Organization. Staff add skills and capacity in exchange
          for wages. Falling loyalty affects decisions and can end your campaign.
        </p>
        {ranks.map((r, i) => (
          <p key={r}>
            {r} ·{" "}
            {Math.round(
              balance.xp[i] *
                balance.progress[["Easy", "Normal", "Hard", "Extreme"].indexOf(g.difficulty)],
            )}{" "}
            XP
          </p>
        ))}
        <h2>Pressure</h2>
        <p>
          Trades add heat. Higher heat increases the chance of a fictional Meridian Commission
          investigation. The record in Intelligence tracks legal decisions. Rest spends a day and 100
          credits to restore up to 15 health and remove six extra heat.
        </p>
        {threats.map((t, i) => (
          <p key={t}>
            {i * 20}+ heat · {t}
          </p>
        ))}
        <p>
          Defeat follows zero health, three arrests, net worth of −12,500 or less, or a staff of three or
          more with everyone below 10 loyalty.
        </p>
      </details>
    </section>
  );
}
