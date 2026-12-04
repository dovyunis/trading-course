# בורסה מאפס — Stock Trading Course (Hebrew)

A static Hebrew (RTL) site that teaches stock trading from beginner to expert. No build step.

**Live site:** https://bursa-meefes.pages.dev/

- **מתחילים (Beginner)** — 6 lessons: what a share is, why prices move, securities types, before you start, opening an account, first buy and sell
- **בינוניים (Intermediate)** — 6 lessons: order types, fundamental analysis, portfolio building, Israeli tax, fees, investor psychology
- **מתקדמים (Advanced)** — 6 lessons: technical analysis, risk management and position sizing, margin and shorting, options, strategies and backtesting, trading plan and journal

Each lesson ends with a 3-question quiz (2/3 marks it complete; progress is saved in the browser). Also included:

- **מושגים** — 80-term Hebrew/English glossary with search and level filter
- **איפה מתחילים** — bank vs. Israeli broker vs. foreign broker, a "what fits me" helper, and a checklist
- **מחשבונים** — compound interest with management fees, and position size by risk %

Content is educational only and is not investment or tax advice.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy (Cloudflare Pages)

```bash
mkdir -p dist && cp -R index.html css js dist/
npx wrangler pages deploy dist --project-name bursa-meefes --branch main --force
```

`--force` keeps it on classic Cloudflare Pages (`*.pages.dev`); newer wrangler versions otherwise deploy it as a Worker.

## Project layout

```
index.html        page shell (header, hero, footer)
css/styles.css    all styles, light/dark tokens
js/data.js        lessons (TRACKS) and glossary (G)
js/app.js         router, rendering, quizzes, progress, calculators, hero chart
```

## Editing content

Lessons are plain objects in `js/data.js`:

```js
{
  id: "b7", title: "…", sum: "…", min: 10,
  yt: "YouTube search query",
  html: T(`<h2>…</h2><p>…</p>`),
  quiz: [{ q: "…", o: ["…", "…", "…", "…"], a: 0, e: "explanation" }]
}
```

Glossary rows are `[hebrew, english, definition, level]` with level 1–3.
