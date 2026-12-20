# AGENTS.md: Leftist Finder

Guide for AI coding agents (and people) changing or forking this repo. Read it before editing.

Finds economically left candidates on US ballots: socialists, and candidates a socialist organisation endorsed, each linked to the endorsement. Live at https://joshspsuedonym.github.io/leftist-finder/.

## Layout

| File | What it is |
|---|---|
| `data.js` | `checked` date, `tendencies`, `orgs`, `elections`, `candidates`, `targets`, `coming`, `primaries`, `establishment`, `states`. |
| `app.js` | Search by state and place, filters, the "check a candidate yourself" tool, rendering. |
| `index.html`, `style.css` | Page and styles. |
| `tests/validate.mjs` | Checks `data.js`: dates, ids, references between elections, candidates and orgs, sources. |
| `tests/e2e.mjs` | Search, filters, candidate check, phone and dark mode in a browser. |

## Tests

```sh
npm test        # node tests/validate.mjs
npm run e2e     # browser test
```

## Rules specific to this repo

- **Accuracy about real people comes first.** Every candidate needs a source that shows the endorsement or membership: the organisation's own announcement where possible, plus independent coverage. Never add a candidate, endorsement, date or quote you have not confirmed from a source you actually opened. Don't guess from memory.
- **Who counts** is defined in the README ("Who counts"). Keep the distinction between `tier: 'socialist'` (member, endorsed or on a socialist line) and `'recommended'` (recommended but not endorsed). Groups that also back mainstream Democrats don't qualify someone on their own.
- **Neutral wording.** Describe what a candidate is and who endorsed them. No campaigning language, and nothing negative about opponents beyond plain facts.
- **Dates go stale.** Remove or mark candidates who dropped out, and update `checked` (YYYY-MM-DD) whenever you re-verify. Elections must use ISO dates.
- Election rules (closed primaries, runoffs) differ by state and change; cite them when you add them.

## Rules for every change

- **No build step, no dependencies at runtime.** Plain HTML, CSS and JavaScript loaded with `<script>` tags. Don't add a framework, bundler, CDN, analytics or any request to another site. The page must work opened as a file or from any static host.
- **Privacy:** nothing leaves the browser. State lives in `localStorage` only.
- **Run the tests before you finish** (commands above). Browser tests need Playwright (`npm i -D playwright && npx playwright install chromium`), or set `CHROME_PATH` to a Chromium you have.
- **Be honest about what was checked.** This project is AI-written and says so in the README. If you add content you could not verify, say so in the commit message; don't remove the README warning.
- **Writing style for user-facing text:** plain, short sentences; sentence case; no marketing words.
- **Licence:** MIT. Forks are welcome; keep the `LICENSE` file.
