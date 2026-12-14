import { expect, it } from "vitest";
import { act, step, newGame, preview, collectionOptions, incident } from "../src/engine";
import { decode } from "../src/schema";

function visit(stage = 0) {
  const g = newGame("due");
  g.debt = 1000;
  g.collection = { due: 1, stage };
  g.encounter = incident(g, "collector");
  return g;
}
it("schedules increasingly frequent visits, including during elective hospital visits", () => {
  const g = newGame("schedule");
  g.cash = 50000;
  step(g, { type: "borrow", qty: 1000 });
  const days = [];
  for (let day = 2; day <= 20; day++) {
    const due = preview(g, "hospital").collector;
    step(g, { type: "hospital" });
    expect(!!g.encounter).toBe(due);
    if (!g.encounter) continue;
    days.push(g.day);
    expect(g.encounter.kind).toBe("collector");
    expect(act(g, { type: "advance" })).toEqual(g);
    const saved = decode(JSON.parse(JSON.stringify(g)));
    const resolved = act(saved, { type: "choice", id: 1 });
    step(g, { type: "choice", id: 1 });
    expect(g).toEqual(resolved);
    expect(g.ending).toBeNull();
    step(g, { type: "ack" });
  }
  expect(days).toEqual([8, 13, 16, 18, 19, 20]);
});
it("settles once across cash and savings and keeps the schedule after partial payments", () => {
  const g = visit();
  g.cash = 250;
  g.bank = 850;
  const paid = act(g, { type: "choice", id: 0 });
  expect(paid).toMatchObject({ cash: 0, bank: 100, debt: 0, health: 100 });
  expect(paid.collection).toBeUndefined();
  expect(act(paid, { type: "choice", id: 0 })).toEqual(paid);
  const partial = act(g, { type: "choice", id: 2 });
  expect(partial).toMatchObject({ cash: 0, bank: 600, debt: 500, collection: { due: 6, stage: 1 } });
  step(partial, { type: "ack" });
  step(partial, { type: "withdraw", qty: 500 });
  step(partial, { type: "repay", qty: 100 });
  expect(partial.collection?.due).toBe(6);
  step(partial, { type: "repay", qty: 400 });
  expect(partial.collection).toBeUndefined();
  step(partial, { type: "borrow", qty: 30 });
  expect(partial.collection).toEqual({ stage: 0, due: 8 });
});
it("keeps a short result until Continue, including across offline saves", () => {
  const g = visit();
  g.cash = g.debt;
  step(g, { type: "choice", id: 0 });
  expect(decode(g).outcome?.title).toBe("Debt cleared");
  expect(g.report).toContain("Visits stopped");
  expect(() => decode({ ...g, outcome: { ...g.outcome, detail: 7 } })).toThrow();
  const earlier = structuredClone(g);
  delete earlier.outcome;
  expect(decode(earlier).report).toBe(g.report);
  step(g, { type: "ack" });
  expect(g.outcome).toBeUndefined();
  expect(g.report).toBe("");
  expect(g.timeline.some((entry) => entry.detail.includes("Visits stopped"))).toBe(true);
});

it("offers two zero-cash choices and applies Second Chance or permanent death", () => {
  const g = visit(4);
  g.cash = 0;
  g.bank = 0;
  g.rng = 1;
  g.cooldown = 1;
  expect(
    collectionOptions(g)
      .choices.filter((c) => c.available)
      .map((c) => c.label),
  ).toEqual(["Leave unpaid", "Negotiate"]);
  expect(act(g, { type: "choice", id: 0 })).toEqual(g);
  const dead = act(g, { type: "choice", id: 3 });
  expect(dead.ending).toBe("Died · Debt collector");
  expect(act(decode(dead), { type: "advance" })).toEqual(dead);
  g.cooldown = 0;
  const saved = act(g, { type: "choice", id: 1 });
  expect(saved.stats.rescues).toBe(1);
  expect(saved.recovery).toBe(1);
  step(saved, { type: "ack" });
  step(saved, { type: "advance" });
  expect(saved.encounter?.kind).toBe("collector");
});
it("defers until arrival or release and suppresses the ordinary draw that day", () => {
  for (const transit of [true, false]) {
    const g = newGame("defer");
    g.debt = 900;
    g.collection = { due: 2, stage: 2 };
    g.heat = 100;
    if (transit) {
      g.rank = 4;
      g.capacity += 20;
      step(g, { type: "travel", id: 36 });
    } else {
      g.prison = 2;
      step(g, { type: "advance" });
    }
    expect(g.encounter).toBeNull();
    expect(preview(g)).toMatchObject({ collector: true, police: 0, gang: 0 });
    step(g, { type: "advance" });
    expect(decode(g).encounter?.kind).toBe("collector");
  }
});
it("preserves USD balances and gives older debt a full grace period", () => {
  const old = { ...newGame("₡seed"), fx: 80, debt: 1000, summary: "Debt ₡1,000" };
  const g = decode(old);
  expect(g.summary).toBe("Debt $1,000");
  expect(g.seed).toBe(old.seed);
  expect(g).not.toHaveProperty("fx");
  step(g, { type: "hospital" });
  expect(g.collection?.due).toBe(8);
  expect(() => decode({ ...g, collection: { due: 8, stage: 6 } })).toThrow();
  expect(() => decode({ ...visit(), debt: 0 })).toThrow();
});
