import {
  collectionDue,
  balance,
  preview,
  ledger,
  cities,
  travel,
  type Action,
  type Game,
} from "./engine";
import { Popup, money, signed } from "./screens";
export function Day({
  g,
  action,
  close,
  commit,
}: {
  g: Game;
  action: Action;
  close: () => void;
  commit: () => void;
}) {
  const trip = action.type === "travel" ? travel(g, action.id) : undefined;
  const p = preview(g, action.type, trip?.days);
  const l = ledger(g);
  const shortfall = Math.max(0, (trip?.cost ?? 0) + p.cost - g.cash - l.net - l.interest);
  const draw = Math.min(shortfall, g.bank);
  const nextDebt = g.debt + l.interest + shortfall - draw;
  return (
    <Popup title={"Day " + g.day + " → " + (g.day + 1)} close={close}>
      <h2 className="capitalize">
        {trip && action.type === "travel"
          ? "Travel to " + cities[action.id].name
          : action.type === "advance"
            ? "Daily settlement"
            : action.type}
      </h2>
      {trip && (
        <p>
          Fare {money(trip.cost)} · {trip.days} d total · Advance one day now
        </p>
      )}
      <p>
        {p.cost > 0
          ? "Cost " + money(p.cost)
          : p.cost < 0
            ? "Earn " + money(-p.cost)
            : "No extra charge"}{" "}
        · Health +{p.heal} · Heat {g.heat} → {p.after}
      </p>
      <p>
        {p.collector ? (
          <b className="down">Debt collector tomorrow · Risk of injury or death</b>
        ) : (
          <>
            Risk at {p.riskHeat} heat · Police {p.police}% · Gang {p.gang}%
            {p.travelBonus > 0 && <small>Includes +{p.travelBonus}% for easy travel rivals</small>}
          </>
        )}
      </p>
      <p>
        Income {money(l.income)} · Payroll {money(l.payroll)} · Upkeep {money(l.upkeep)} · Overhead{" "}
        {money(l.overhead)} · Interest {money(l.interest)}
      </p>
      {(shortfall > 0 || g.debt > 0) && (
        <p>
          From savings {money(draw)} · Debt {money(g.debt)} → {money(nextDebt)}
          {nextDebt > 0 && !p.collector && (
            <> · Collector due day {g.debt ? collectionDue(g) : g.day + 1 + balance.collectionGrace}</>
          )}
        </p>
      )}
      <button className="gold full" disabled={g.cash < p.cost + (trip?.cost ?? 0)} onClick={commit}>
        Next day · {signed(l.net - p.cost - (trip?.cost ?? 0))} net
      </button>
    </Popup>
  );
}
