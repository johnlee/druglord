import Dexie, { type Table } from "dexie";
import type { Game } from "./engine";
import { decode } from "./schema";
export { decode };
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
db.version(3).stores({ careers: "id" });
const table: Table<Save, string> = db.table("campaigns");

const careers: Table<Game, string> = db.table("careers");
async function archive(game: Game) {
  if (game.ending && !(await careers.get(game.id))) await careers.add(game);
}
export async function hall() {
  return (await careers.toArray()).flatMap((row) => {
    try {
      return [decode(row)];
    } catch {
      return [];
    }
  });
}
export async function list() {
  const rows = (await table.toArray())
    .map((s) => {
      try {
        return { ...s, game: decode(s) };
      } catch {
        return { ...s, game: null };
      }
    })
    .sort((a, b) => b.time - a.time);
  const completed = rows.filter((s) => s.game?.ending);
  if (completed.length)
    await db.transaction("rw", careers, async () => {
      for (const row of completed) await archive(row.game!);
    });
  return rows;
}
export const save = (game: Game, slot = "Auto") =>
  db.transaction("rw", table, careers, async () => {
    await table.put({ slot, time: Date.now(), game });
    await archive(game);
  });
export const erase = (slot: string) => table.delete(slot);
export function download(game: Game) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ game })], { type: "application/json" }));
  a.download = "empire-day-" + game.day + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
