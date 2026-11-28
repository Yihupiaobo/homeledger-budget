# homeledger-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Yihupiaobo/homeledger-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Yihupiaobo/homeledger-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

## HomeLedger — Household Budget

HomeLedger is a complete household budget site that runs from static files
in a browser — no server, no account, no network. It opens with six months
of realistic sample figures for the Miller household so every page is alive
from the first click, and everything you change is saved in the browser.

## What it does

- **Dashboard** — this month's income, spending and what's left; a budget
  pace bar; a category donut; six-month income-vs-spending bars; recent
  activity; savings goal progress.
- **Transactions** — the full ledger with month / category / type filters
  and search, a live filtered summary, and add / edit / delete with
  validation.
- **Budgets** — one card per category with spent vs limit, what's left or
  over, editable monthly limits, and a budget-coach note.
- **Charts** — six months of grouped bars, this month by category, and a
  "what the household kept" panel with the savings rate.
- **Savings Goals** — goals with targets, progress, deposit buttons and a
  projected finish date at the current surplus pace; create your own.
- **Bills** — the month's fixed bills with due days and paid / due status.
- **Data** — export and import a JSON backup, restore the samples, or
  clear entries. Data lives only in local storage.

## Run it

Serve the `app/` folder with any static file server, for example:

```
node serve.ts --port 8090
```

then open http://localhost:8090 in a desktop or phone browser. To hand the
site in the way the bounty scorer does:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` to `out/` and writes
`out/dossier.json`. Node.js 22.18 or later, standard library only.

## Layout

- `app/` — the site itself (hand-written HTML, CSS and vanilla JS, no
  dependencies, no build step, no external requests)
- `main.ts` — the hand-in program described above
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unmodified
- `screenshots/` — real captures of the site running (desktop + phone)

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7egmybtq&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
