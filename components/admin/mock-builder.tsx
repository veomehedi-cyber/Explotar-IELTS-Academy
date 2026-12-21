import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { mockItem } from "@/app/admin/mock-portal-actions";
import { field } from "./ui";

export type BuilderSet = { id: string; title: string; skill: string; part: number; status: string; questions: number };
export type BuilderItem = { id: string; position: number; set: BuilderSet };

const SKILLS = ["listening", "reading", "writing", "speaking"] as const;
const PART = { listening: "Section", reading: "Passage", writing: "Task", speaking: "Part" } as const;
const EXPECT = { listening: 4, reading: 3, writing: 2, speaking: 3 } as const;
const COLOR = { listening: "bg-sky-500", reading: "bg-emerald-500", writing: "bg-orange-500", speaking: "bg-pink-500" } as const;

/** Pick the practice sets that make up a mock test, grouped by skill (server component, plain forms). */
export function MockBuilder({ mockId, mode, skill, items, sets }: { mockId: string; mode: string; skill: string | null; items: BuilderItem[]; sets: BuilderSet[] }) {
  const skills = mode === "sectional" && skill ? [skill as (typeof SKILLS)[number]] : SKILLS;
  const used = new Set(items.map((i) => i.set.id));
  return (
    <section id="builder" className="mt-10 scroll-mt-28">
      <h2 className="text-xl font-bold">Sections of this test</h2>
      <p className="text-sm text-slate-600">Add practice sets in exam order. A full test normally has Listening 4 sections, Reading 3 passages, Writing 2 tasks and Speaking 3 parts.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {skills.map((sk) => {
          const mine = items.filter((i) => i.set.skill === sk);
          const choices = sets.filter((s) => s.skill === sk && !used.has(s.id));
          return (
            <div key={sk} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-bold capitalize"><span className={`h-2.5 w-2.5 rounded-full ${COLOR[sk]}`} aria-hidden />{sk}</h3>
                <span className={`text-sm font-semibold ${mine.length === EXPECT[sk] ? "text-emerald-700" : "text-slate-500"}`}>{mine.length} / {EXPECT[sk]}</span>
              </div>
              <ol className="mt-3 space-y-1.5">
                {mine.map((it, idx) => (
                  <li key={it.id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span className="flex-1">
                      <span className="font-semibold">{it.set.title}</span>{" "}
                      <span className="text-slate-500">· {PART[sk]} {it.set.part} · {it.set.questions} q{it.set.status !== "published" ? " · draft" : ""}</span>
                    </span>
                    {(["up", "down"] as const).map((dir) => (
                      <form key={dir} action={mockItem}>
                        <input type="hidden" name="mock_id" value={mockId} /><input type="hidden" name="id" value={it.id} /><input type="hidden" name="action" value={dir} />
                        <button disabled={dir === "up" ? idx === 0 : idx === mine.length - 1} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white disabled:opacity-30" aria-label={`Move ${dir}`}>
                          {dir === "up" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                        </button>
                      </form>
                    ))}
                    <form action={mockItem}>
                      <input type="hidden" name="mock_id" value={mockId} /><input type="hidden" name="id" value={it.id} /><input type="hidden" name="action" value="remove" />
                      <button className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700" aria-label="Remove"><X size={15} /></button>
                    </form>
                  </li>
                ))}
                {mine.length === 0 && <li className="text-sm text-slate-500">No {sk} sets yet.</li>}
              </ol>
              <form action={mockItem} className="mt-3 flex gap-2">
                <input type="hidden" name="mock_id" value={mockId} /><input type="hidden" name="action" value="add" />
                <select name="set_id" required defaultValue="" className={field} aria-label={`Add a ${sk} set`}>
                  <option value="" disabled>{choices.length ? `Choose a ${sk} set…` : `No more ${sk} sets — create one under Practice sets`}</option>
                  {choices.map((s) => <option key={s.id} value={s.id}>{PART[sk]} {s.part} · {s.title} ({s.questions} q){s.status !== "published" ? " — draft" : ""}</option>)}
                </select>
                <button disabled={!choices.length} className="inline-flex min-h-tap shrink-0 items-center gap-1 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white disabled:opacity-40"><Plus size={15} /> Add</button>
              </form>
            </div>
          );
        })}
      </div>
    </section>
  );
}
