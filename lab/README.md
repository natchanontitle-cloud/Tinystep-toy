# Coding & Thinking Lab (module)

A separate module inside Tinystep-toy. It trains computational thinking, coding and executive-function skills through practice, games, missions and printable workbooks. It keeps its own data and does not change the development check.

Open it at `/Tinystep-toy/#lab`, from the landing page ("Try the Lab free"), from the parent switcher ("Coding & Thinking Lab"), from the admin tab "🧪 Lab", or from the "Keep practising in the Lab" box under toy recommendations.

## Files

| File | What it holds |
|---|---|
| `lab-data.js` | Pure data and generators, no DOM: 16 skills, mapping onto the 6 Tiny Step axes, content banks, item generators, robot world, Integrated and Grand Challenge definitions. Exposes `window.TSKLabData`. |
| `lab.js` | UI: the 6 sections, item renderers, robot editor with 3-step hints, Thinking Games, progress store, workbook builder and print. Exposes `window.TSKLab`. |
| `lab.css` | Styles, using the app's design (white and light blue, purple `#8B5CF6` pills, radius 24, Nunito, Fredoka One, Mitr). Includes the A4 print styles. |

`index.html` only adds: the CSS/JS includes, `<section id="v-lab">`, the parent switcher `#ptabs`, an admin tab, a landing section, a `window.TSKHost` bridge, `adm.view === 'lab'` handling in `applyView()`, and one call to `TSKLab.recBox(w)` inside `drawRec()`.

## Skill map

Groups: Computational Thinking (dec, pat, abs, alg, dbg), Coding (seq, evt, loop, cond, var, fn), Executive Functions (wm, ic, cf, plan, emo).
Each skill has `ax: [FM, EF, LG, LN, CR, SE]` weights from 0 to 5. The parent view and the progress radar use these weights. The app has 6 axes, not 5.

Learning structure: A Skill Practice (one skill), B Integrated Challenge (several skills in one robot puzzle), C Grand Challenge "Save the Magic Forest" (6 missions that unlock in order). Each comes in 3 levels: Easy (4–6), Medium (6–8) and Hard (8–12).

## Items (JSON)

`TSKLabData.genItem(skill, seed, level)` returns plain JSON, so the same item can feed the app, the workbook, a database or an AI generator.

```
{ skill, level, seed, kind, prompt:{th,en}, ...kind fields, ans }
kind: mc | multi | order | sort | sort2 | find | memory | robot
robot: { map:{w,h,g:[rows], sol, blocks}, limit, debug?, start?, bugAt?, plan?, best?, fn? }
map cells: . path, # tree, ~ water, B broken bridge, * berry, S start, G goal
block: { c: 'U'|'D'|'L'|'R'|'F' (fix bridge)|'P' (⭐ function), n: 1..4 repeat }
```

The checker is `TSKLabData.run(map, program, fnDef)`, so any program that reaches the goal counts. That is why every puzzle accepts many solutions. Hints never show the full answer: 1 strategy, 2 next target and first move, 3 half of a path, or the bug block, or the size of ⭐.

To add an activity: add a generator to `GEN` (or an entry to `INTEGRATED` / `GRAND`) in `lab-data.js`. It shows up in practice, progress and the workbook.

## Progress data (separate from assessment)

- Local: `localStorage['tsk-lab-v1'] = { v:1, profiles: { <child_ref or 'guest'>: { skills, integ, grand, games, log[], gseed, ms } } }`
- Sheet (signed-in parents only): tab `lab_progress` with columns `date, member, child_ref, activity (skill|integ|grand|game|book), item_id, level (easy|medium|hard), score, max, stars, hints, seconds, lab_version`. The current Apps Script creates the tab by itself.
- The assessment data (`children` tab, TSKD1/TSK1 codes) is never read or written by the Lab.

Future database table (Supabase draft):

```sql
create table lab_progress (
  id bigint generated always as identity primary key,
  child_id uuid references children(id) on delete cascade,
  activity text not null check (activity in ('skill','integ','grand','game','book')),
  item_id text not null,
  level smallint not null check (level between 0 and 2),
  score int, max int, stars smallint, hints smallint, seconds int,
  lab_version text, created_at timestamptz default now()
);
alter table lab_progress enable row level security;
-- policy: parents read/write rows of their own children (same as child_results)
```

## Printable Workbook

Pick skills, level, count (6/10/16/20) and language (TH/EN). It builds A4 pages: a cover with a parent guide, 2 items per page with space to write, draw and trace, and an answer key at the back. The set code `TSKL-<E|M|H>-<seed>` rebuilds the same workbook, so fixed sets can later be sold as products. The footer carries the member code. Printing needs sign-in (or admin), like worksheets. Use the browser's "Save as PDF".

## Read aloud and picture instructions (ages 4–6)

- Every question, rule and story gets a 🔊 button. It uses the browser's speech (`speechSynthesis`) in Thai (`th-TH`) or English (`en-US`) and turns emoji and symbols into words (⬆️ → "up", 🍓🍓 → "2 berries", `×3` → "3 times"). Text choices are read after the question.
- At Easy level the question is read automatically and the feedback is spoken. Parents can switch this off with the "Read aloud" button in the Lab header (saved in `localStorage['tsk-lab-ui']`).
- Each question shows a picture strip of what to do (👀 look → 👆 tap → ✅ check; ⬆️➡️ → ▶️ → 🏠 for the robot). At Easy level, number answers also show dots to count.
- If a device has no Thai voice, the app shows a short note. The parent can add a Thai voice in the device settings.
