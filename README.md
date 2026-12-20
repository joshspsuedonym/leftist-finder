# Leftist Finder

**Use it online: https://joshspsuedonym.github.io/leftist-finder/**

[![Screenshot of leftist-finder](.github/screenshot.png)](https://joshspsuedonym.github.io/leftist-finder/)

Find economically left candidates on your ballot in the US: socialists, and candidates a socialist
organisation has endorsed. Mainstream progressives are left out on purpose. Every candidate links to
the announcement of their endorsement.

> [!WARNING]
> **Vibe-coded: expect mistakes.** The app and its data were put together with an AI model (Claude)
> and have not been checked by anyone else. Candidates drop out, endorsements change and dates
> move. Check the linked sources and your official sample ballot before you vote.

## What it does
- **Find:** pick your state and, optionally, a city or ward. You see upcoming elections with leftist
  candidates, soonest first, with the date, whether the primary is closed, runoff rules, and links
  to find your ward and check your registration.
- **Find more near you:** the organisations whose endorsements count, for places with nothing listed yet.
- **Check a candidate yourself:** tick what you know about anyone on your ballot and get a verdict:
  leftist, progressive but not leftist ("barely left"), mixed record, or not left.

## Who counts
A candidate is listed if they are a member of, or endorsed by, a socialist or communist
organisation, or run on a socialist or eco-socialist party line. Every tendency counts, and a "Kind of left" filter and guide cover them:
- Democratic socialist: DSA, Socialist Party USA
- Orthodox Marxist: Marxist Unity Group (DSA caucus), Socialist Labor Party
- Marxist–Leninist: PSL, Communist Party USA, Workers World Party, Freedom Road, Peace and Freedom (California)
- Anti-revisionist / Stalinist: American Party of Labor
- Maoist: Freedom Road, Revolutionary Communist Party
- Trotskyist: Socialist Alternative, Socialist Workers Party, Socialist Equality Party, Revolutionary Communists of America
- Eco-socialist: Green Party
- Market socialist, libertarian socialist / anarchist, left / council communist, left accelerationist:
  explained in the guide, though these currents rarely or never run candidates
- Left-populist: Vermont Progressive Party, Justice Democrats (listed, but don't qualify a candidate on their own) Groups that also back mainstream Democrats (Working Families Party,
Our Revolution, the Congressional Progressive Caucus) don't qualify someone on their own.
Non-socialists that a socialist group only *recommends* are hidden unless you turn them on.

"Left" here means left on the economy: public ownership, single-payer healthcare, social housing,
strong unions, taxing wealth.

## Data
All candidates live in `data.js`, each with sources. The data was last checked on the date in
`checked`. In December 2026 most 2027 and 2028 endorsements had not been announced yet, so the
list is short and needs updating as chapters announce their slates.

## Run it
No build step: open `index.html`. Nothing is sent anywhere; the last search is remembered in your browser.

```sh
npm test       # check data.js (Node 18+)
npm run e2e    # drive the page in a browser (needs `npm install` and `npx playwright install chromium`)
```

## Licence
Code: MIT. The bundled Archivo font is under the SIL Open Font License (`fonts/OFL.txt`).
