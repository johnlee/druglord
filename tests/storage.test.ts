import "fake-indexeddb/auto";
import { it, expect } from "vitest";
import { decode, list, save, erase, hall } from "../src/storage";
import { newGame, act, incident } from "../src/engine";
it("isolates archives from slots and deduplicates reloads", async () => {
  const g = newGame("test");
  g.day = 501;
  await save(g, "Slot 1");
  const ended = act(g, { type: "retire" });
  await save(ended);
  await save(decode(ended));
  expect((await list()).find((s) => s.slot === "Slot 1")?.game).toEqual(g);
  await erase("Slot 1");
  await save(newGame("next"));
  expect(await hall()).toEqual([ended]);
});
it("preserves legacy resources and histories and clears obsolete decisions", () => {
  const g = newGame("legacy");
  const old = {
    ...g,
    version: 1,
    history: g.prices.map((p) => [p]),
    assets: Array(5).fill(false),
    values: g.values.slice(0, 5),
    mode: "Classic",
    limit: 30,
    day: 23,
    rank: 1,
    capacity: 41,
    arrests: 2,
    npcs: g.npcs.slice(0, 12),
    log: ["Day 3 · Visit"],
    encounter: { id: 8 },
  };
  old.npcs[0].hired = true;
  const upgraded = decode({ game: old });
  expect(upgraded).toMatchObject({
    version: 3,
    day: 23,
    rank: 1,
    arrests: 2,
    encounter: null,
    log: old.log,
    cash: g.cash,
    rng: g.rng,
  });
  expect(upgraded.npcs[0].hired).toBe(true);
  expect(upgraded).not.toHaveProperty("mode");
  expect(decode({ ...old, version: 0, unlocked: undefined, ending: "Deadline" }).timeline).toEqual([]);
});
it("rejects broken imports and restores live decisions", () => {
  const g = newGame("sample");
  for (const patch of [
    { version: 9 },
    { city: 40 },
    { prices: [-1] },
    { npcs: [] },
    { encounter: {} },
    { journey: {} },
    { timeline: [null] },
  ])
    expect(() => decode({ ...g, ...patch })).toThrow();
  g.encounter = incident(g, "gang");
  expect(decode({ game: g })).toEqual(g);
});
