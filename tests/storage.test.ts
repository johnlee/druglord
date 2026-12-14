import "fake-indexeddb/auto";
import { it, expect } from "vitest";
import { decode, list, save, erase } from "../src/storage";
import { newGame, act } from "../src/engine";
it("isolates slots and supports deletion", async () => {
  const g = newGame("test");
  await save(g, "Slot 1");
  await save(act(g, { type: "advance" }));
  expect((await list()).find((s) => s.slot === "Slot 1")?.game).toEqual(g);
  await erase("Slot 1");
  expect(await list()).toHaveLength(1);
});
it("upgrades the pre-discovery version and rejects broken saves", () => {
  const g = newGame("old");
  expect(decode({ ...g, version: 0, unlocked: undefined })).toEqual(g);
  for (const patch of [{ version: 9 }, { city: 40 }, { prices: [-1] }, { npcs: [] }, { encounter: {} }])
    expect(() => decode({ ...g, ...patch })).toThrow();
});
