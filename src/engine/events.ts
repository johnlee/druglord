import { activity } from "./markets";
import type { Game, Encounter } from "./types";
import { balance as b, cities } from "./data";
import {
  active,
  team,
  status,
  clamp,
  dollars,
  encounterRisk,
  entry,
  record,
  maxHealth,
  random,
  roll,
  strength,
  threat,
  pick,
  capacity,
  recruit,
  used,
  victoryCash,
} from "./core";

const rules = b.incident;
export function incident(g: Game, kind: Encounter["kind"]): Encounter {
  if (kind === "collector")
    return {
      kind,
      title: "Debt collector",
      danger: b.collection[g.collection?.stage ?? 0].risk,
      participants: active(g).map((n) => g.npcs.indexOf(n)),

      before: g.health,
      loss: 0,
      affected: [],
      items: 0,
      startHeat: g.heat,
    };
  const local = ["Velvet", "Indigo", "Amber", "Silver", "Glass", "Quiet"][(g.city + roll(g, 6)) % 6];
  const title =
    kind === "police"
      ? threat(g) + " · Meridian inquiry"
      : local +
        " " +
        pick(g, ["Echo", "Lanterns", "Orbit", "Tide", "Chorus"]) +
        " · " +
        cities[g.city].name;
  const danger = Math.round(
    (rules.base[kind] + g.heat * rules.heat + Math.min(g.day, b.dangerPlateau) * rules.day) *
      encounterRisk(g.difficulty),
  );
  return {
    kind,
    title,
    danger,
    participants: active(g).map((n) => g.npcs.indexOf(n)),

    before: g.health,
    loss: 0,
    affected: [],
    items: 0,
    startHeat: g.heat,
  };
}
export function rescue(g: Game) {
  const [, chance, percent] = b.second.findLast(([day]) => day <= g.day)!;
  const crew = active(g);
  const loyalty = crew.reduce((s, n) => s + n.loyalty, 0) / Math.max(1, crew.length);
  return {
    chance: g.cooldown
      ? 0
      : Math.min(
          b.rescueCap,
          chance +
            (g.milestones.includes("Legendary") ? b.legendaryRescue : 0) +
            Math.floor(strength(g) / 100) +
            Math.floor(loyalty / 20),
        ),
    hp: Math.ceil((maxHealth(g) * percent) / 100),
  };
}
function secondChance(g: Game, e: Encounter) {
  const { chance, hp } = rescue(g);
  if (chance) g.stats.checks++;
  if (!chance || random(g) * 100 >= chance) {
    g.ending = "Died · " + e.title;
    return chance ? "Second Chance failed (" + chance + "%)" : "Second Chance on cooldown";
  }
  const stories = ["Against All Odds · A stranger stays until help arrives."];
  const veteran = active(g).find((n) => n.days >= 25 && n.loyalty >= 90);
  if (veteran)
    stories.push(veteran.name + " calls in a favor after " + veteran.days + " days together.");
  if (g.rank >= 3) stories.push("Emergency coverage comes through just in time.");
  if (g.rank === 4) stories.push("Your private medical team answers the call.");
  if (g.day >= 100) stories.push("Miracle Recovery · The lights come back into focus.");
  if (g.day >= 200) stories.push("Untouchable · You wake to voices in the corridor.");
  if (g.milestones.includes("Legendary"))
    stories.push("Living Legend · An old friend waits at your bedside.");
  const fee = Math.min(g.cash, b.hospital);
  g.cash -= fee;
  e.loss += fee;
  g.stats.rescues++;
  g.health = hp;
  g.cooldown = b.cooldown;
  g.recovery = 1;
  return (
    "Second Chance (" +
    chance +
    "%) · " +
    pick(g, stories) +
    " Restored " +
    hp +
    " from zero · " +
    dollars(fee) +
    " · 1 recovery day"
  );
}
export function ratings(g: Game, kind: Encounter["kind"], crew = active(g)) {
  const police = kind === "police";
  let power = g.equipment * b.gearPower,
    resilience = power * 0.7;
  for (const n of crew) {
    const weight = (n.health * n.loyalty) / 10000;
    power += (n.strength + n.level) * weight * (police ? 1.55 : 1.8);
    resilience += (n.resilience + n.level) * weight * (police ? 2 : 2.2);
  }
  return { power: Math.round(power), resilience: Math.round(resilience) };
}
export function options(g: Game) {
  const e = g.encounter!,
    police = e.kind === "police";
  const count = team(g).length;
  const recruit = g.npcs.find((n) => !n.hired && status(n) === "Available" && n.rank <= g.rank);
  const fine = Math.ceil((g.cash + g.bank) * rules.fine) + e.danger * 2;
  const units = g.inventory.find(Boolean) ?? 0;
  const choices = (
    police
      ? ["Accept penalty", "Appeal", "Hire a mediator"]
      : ["Withdraw", "Negotiate", "Hire a mediator"]
  ).map((label, id) => {
    const hire = id === 2 ? recruit : undefined;
    const fee = hire ? hire.wage * 3 : 0;
    const crew = active(g);
    if (hire) crew.push(hire);
    const { power, resilience } = ratings(g, e.kind, crew);
    const accept = police && id === 0;
    const chance = accept
      ? 0
      : Math.round(
          1000 /
            (1 +
              Math.exp(
                e.danger * 0.022 -
                  0.72 -
                  g.rank * 0.22 -
                  (2.8 * power) / (power + 440) -
                  [0, 0.36, 0.84][id],
              )),
        ) / 10;
    const protection = resilience / (resilience + 300);
    const injury = accept ? 0 : Math.round([50, 94, 72][id] * (1 - 0.86 * protection));
    const damage = accept
      ? 0
      : Math.max(4, Math.round(e.danger * [0.76, 1, 0.85][id] * (1 - 0.86 * protection)));
    const loss = accept
      ? fine
      : Math.max(0, Math.min(g.cash - fee, Math.ceil(fine * (id ? rules.failure : 0.65))));
    const staffRisk =
      accept || !crew.length ? 0 : Math.round([14, 37, 24][id] * (1 - 0.65 * protection));
    const available = id !== 2 || (!!hire && count < b.staff[g.rank] && g.cash >= fee);
    const travel = e.travelRank !== undefined;
    return {
      label,
      hire,
      fee,
      available,
      chance: travel ? Math.max(chance, id === 2 ? 97 : 92) : chance,
      damage,
      injury: travel ? 0 : injury,
      staffRisk: travel ? 0 : staffRisk,
      loss: travel ? Math.min(25, loss) : loss,
      items: travel ? 0 : Math.ceil(units / (id ? 5 : 3)),
      power,
      resilience,
    };
  });
  return { fine, choices, chance: choices[1].chance, damage: choices[1].damage };
}
function casualty(g: Game, e: Encounter) {
  const n = pick(g, active(g));
  if (!n) return;
  const damage = Math.min(n.health, Math.max(12, 55 + roll(g, 70) - n.resilience - g.equipment * 3));
  n.health = clamp(n.health - damage);
  let note = "−" + damage + " health";
  if (!n.health) {
    n.cause = e.title + " · day " + g.day;
    n.hired = false;
    note = "died · " + n.cause;
    entry(g, n.name + " died", n.cause, "Organization", "p" + n.portrait);
    g.npcs.push(recruit(g, g.npcs.length, n.rank));
    const lost = capacity(g);
    if (lost) note += " · " + lost;
  } else if (e.kind === "police" && random(g) < rules.detain) {
    n.detained = 2;
    note += " · detained 2 days";
  }
  record(g, n.history, e.title + " · " + note);
  e.affected.push(n.name + " " + note);
}
export function collectionOptions(g: Game) {
  const rule = b.collection[g.collection?.stage ?? 0];
  const funds = g.cash + g.bank;
  const half = Math.ceil(g.debt / 2);
  return {
    wait: rule.wait,
    choices: [
      {
        label: "Pay in full",
        payment: g.debt,
        available: funds >= g.debt,
        risk: 0,
        damage: 0,
        collapse: 0,
      },
      {
        label: "Leave unpaid",
        payment: 0,
        available: true,
        risk: rule.risk,
        damage: rule.damage,
        collapse: rule.collapse,
      },
      {
        label: "Pay half",
        payment: half,
        available: half < g.debt && funds >= half,
        risk: Math.floor(rule.risk / 2),
        damage: rule.damage,
        collapse: Math.floor(rule.collapse / 2),
      },
      {
        label: "Negotiate",
        payment: 0,
        available: true,
        risk: Math.ceil(rule.risk / 2),
        damage: rule.damage * 2,
        collapse: rule.collapse ? 20 : 0,
      },
    ],
  };
}
type Outcome = { mode: "timing" | "street"; success: boolean; escaped: boolean; result: string };

function finish(g: Game, e: Encounter, title: string, detail: string, positive: boolean) {
  if (!g.ending) {
    g.outcome = g.recovery
      ? {
          kind: e.kind,
          title: "Second chance",
          detail: "You wake up in the hospital. You’ll need a day to recover.",
          positive: true,
        }
      : { kind: e.kind, title, detail, positive };
  }
  g.message = g.report;
  record(g, g.transactions, g.report);
  g.encounter = null;
  return true;
}

// Credit a verified result before the Career entry snapshots net worth.
function awardVictory(g: Game, e: Encounter, outcome?: Outcome) {
  if (!outcome?.success || outcome.escaped) return "";
  const amount = victoryCash(g, outcome.mode);
  const label = outcome.mode === "street" ? "3D shooter win" : "Timing slider win";
  g.cash += amount;
  activity(g, label, amount);
  e.affected.push(label + " · +" + dollars(amount));
  return " +" + dollars(amount) + " win bonus.";
}

function resolveCollector(g: Game, e: Encounter, id: number, outcome?: Outcome) {
  const { choices, wait } = collectionOptions(g);
  const choice = choices[id];
  if (!choice?.available || !g.collection || !g.debt) return false;
  const { payment, damage, risk, collapse } = choice;
  const cash = Math.min(g.cash, payment);
  g.cash -= cash;
  g.bank -= payment - cash;
  g.debt -= payment;
  const bonus = awardVictory(g, e, outcome);
  const detail = [
    outcome?.result ?? choice.label,
    ...e.affected.filter((item) => !outcome?.result.includes(item)),
    dollars(payment) + " paid",
    dollars(g.debt) + " remaining",
  ];
  if (g.debt) {
    g.collection = {
      ...g.collection,
      due: g.day + wait,
      stage: Math.min(g.collection.stage + 1, b.collection.length - 1),
    };
    if (outcome) {
      if (!g.health) detail.push(secondChance(g, e));
    } else {
      const draw = random(g) * 100;
      if (draw < collapse + risk) {
        const hit = draw < collapse ? g.health : Math.min(g.health, damage);
        g.health -= hit;
        g.stats.injuries++;
        detail.push("−" + hit + " health");
        if (!g.health) detail.push(secondChance(g, e));
      } else detail.push("No injury");
    }
    if (!g.ending) detail.push("Next visit on day " + g.collection.due);
  } else detail.push("Visits stopped");
  g.report = e.title + " · " + detail.join(" · ");
  entry(g, e.title, detail.join(" · "), "Encounters", "assets");
  activity(g, e.title + " · " + (outcome?.result ?? choice.label), -payment - e.loss);
  if (!g.debt)
    return finish(g, e, "Debt cleared", "The collector closes the book and walks away.", true);
  const title = outcome?.escaped
    ? "Got away"
    : outcome?.success
      ? "Victory"
      : outcome
        ? "Overpowered"
        : payment
          ? "Half paid"
          : g.health < e.before
            ? "A hard lesson"
            : "More time";
  return finish(
    g,
    e,
    title,
    "The collector will be back " +
      (wait === 1 ? "tomorrow." : "on day " + g.collection.due + ".") +
      bonus,
    outcome?.success ?? g.health >= e.before,
  );
}
export function resolve(g: Game, id: number, outcome?: Outcome) {
  const e = g.encounter;
  if (!e) return false;
  if (e.kind === "collector") return resolveCollector(g, e, id, outcome);
  const choice = options(g).choices[id];
  if (!choice?.available) return false;
  const { hire, fee, loss, items, injury, damage, staffRisk, chance } = choice;
  const police = e.kind === "police";
  if (hire) {
    hire.hired = true;
    g.stats.hires++;
    g.cash -= fee;
    e.participants.push(g.npcs.indexOf(hire));
    e.affected.push("Hired " + hire.name + " · " + dollars(fee));
    record(g, hire.history, "Joined during " + e.title);
    entry(g, "Hired " + hire.name, dollars(fee), "Organization", "p" + hire.portrait);
    capacity(g);
  }
  const bonus = awardVictory(g, e, outcome);
  const success = outcome?.success ?? random(g) * 100 < chance;
  let result =
    outcome?.result ??
    choice.label + " · " + (success ? "Cleared" : !id && police ? "Penalty accepted" : "Setback");
  const before = used(g);
  if (!success) {
    e.loss += loss;
    g.cash -= loss;
    const item = g.inventory.findIndex(Boolean);
    if (item >= 0) {
      g.inventory[item] -= items;
      if (!g.inventory[item]) g.basis[item] = 0;
    }
    if (!outcome && random(g) * 100 < injury) {
      const hit = Math.min(g.health, damage);
      g.health -= hit;
      g.stats.injuries++;
      result += " · −" + hit + " health";
    }
    if (!outcome && random(g) * 100 < staffRisk) casualty(g, e);
    e.items += before - used(g);
    if (police && g.health > 0) {
      g.arrests++;
      g.prison = Math.min(g.arrests, b.maxPrison);
      result += " · Arrest " + g.arrests + " · Imprisoned " + g.prison + " d";
      record(g, g.crimes, e.title + " · " + result);
    }
  }
  const recovery = g.health === 0 ? secondChance(g, e) : "";
  for (const i of e.participants) if (!g.npcs[i].cause) g.npcs[i].survived++;
  g.stats[e.kind]++;
  g.heat = clamp(g.heat - (success ? rules.clearHeat : rules.penaltyHeat));
  g.heatNote = e.title + " · " + e.startHeat + " → " + g.heat;
  g.xp += b.encounterXP;
  const first = g.stats[e.kind] === 1;
  const title = (first ? "First " : "") + (police ? "Police" : "Gang") + " encounter · " + e.title;
  const detail = [
    result,
    e.loss >= b.majorLoss ? "Major financial loss" : "",
    "Health " + e.before + " → " + g.health,
    e.before - g.health >= 40 || recovery ? "Serious injury" : "",
    ...e.affected.filter((item) => !outcome?.result.includes(item)),
    "Lost " + dollars(e.loss) + " · " + e.items + " units",
    "Heat " + e.startHeat + " → " + g.heat,
    recovery,
    !g.prison && !recovery ? "No days lost" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  entry(
    g,
    title,
    detail,
    "Encounters",
    recovery && g.health ? "hospital" : first || g.prison || recovery ? e.kind : "",
  );
  g.report = title + " — " + detail;
  activity(g, (police ? "Police" : "Gang") + " · " + result, -e.loss - fee);
  if (g.prison)
    return finish(
      g,
      e,
      "Arrested",
      "You’ll spend " + g.prison + (g.prison === 1 ? " day" : " days") + " in custody.",
      false,
    );
  if (outcome?.escaped) return finish(g, e, "Got away", "You slip into the crowd and disappear.", true);
  if (success)
    return finish(
      g,
      e,
      police && !outcome ? "Case dismissed" : "Victory",
      (police ? "The police call off the search." : "The rivals back down. The street is yours.") +
        bonus,
      true,
    );
  const lost = [
    e.loss && dollars(e.loss),
    e.items && e.items + (e.items === 1 ? " unit" : " units"),
  ].filter(Boolean);
  const fallen = e.participants.map((i) => g.npcs[i]).find((n) => n.cause);
  return finish(
    g,
    e,
    "Overpowered",
    fallen
      ? fallen.name + " didn’t make it."
      : lost.length
        ? "The gang took " + lost.join(" and ") + "."
        : "The gang drives you off the street.",
    false,
  );
}
