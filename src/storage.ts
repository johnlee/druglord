import Dexie, { type Table } from "dexie";
import { valid, type Game } from "./engine";
export type Save = { slot: string; time: number; game: Game };
const db = new Dexie("empire");
db.version(1).stores({ campaigns: "slot" });
db.version(2)
  .stores({ campaigns: "slot,time" })
  .upgrade((t) =>
    t
      .table("campaigns")
      .toCollection()
      .modify((s) => {
        s.time ??= 0;
      }),
  );
const table: Table<Save, string> = db.table("campaigns");
export function decode(input: unknown): Game {
  if (!input || typeof input !== "object") throw Error("Unknown file");
  const game = "game" in input ? input.game : input;
  if (game && typeof game === "object" && "version" in game && game.version === 0)
    Object.assign(game, { version: 1, unlocked: [] });
  if (!valid(game)) throw Error("Invalid save");
  return game;
}
export async function list() {
  return (await table.toArray())
    .map((s) => {
      try {
        return { ...s, game: decode(s) };
      } catch {
        return { ...s, game: null };
      }
    })
    .sort((a, b) => b.time - a.time);
}
export const save = (game: Game, slot = "Auto") => table.put({ slot, time: Date.now(), game });
export const erase = (slot: string) => table.delete(slot);
export function download(game: Game) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ game })], { type: "application/json" }));
  a.download = "empire-day-" + game.day + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
