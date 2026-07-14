# GitHub Profile Widgets

Live, embeddable SVG widgets built from real GitHub API data — a contribution
graph, a streak card, a top-languages card, a repo-stats card, an achievements
card with 30 earnable badges, a top-contributed-repo card, and a tech-stack
icon strip — plus a homepage that generates the embed snippets for you, and a
full **Profile README Creator** for building the special README that shows
up on your GitHub profile page.

Each widget is just an image URL, so it works anywhere images are allowed
(GitHub READMEs, personal sites, blogs) and reflects fresh data every time
it's fetched.

## Project structure

```
src/
  lib/
    github.ts        GitHub GraphQL client: contributions, streaks, top repo, PR/review/issue counts, in-memory cache
    cache.ts          Tiny TTL cache in front of the GitHub API
    theme.ts           Dark/light color themes + accent-color override
    achievements.ts      Badge category definitions (10 categories x 3 tiers) and evaluation logic
    widgets.ts             Canonical widget registry (id/path/dimensions), shared by the homepage and README Creator
    response.ts              Shared SVG Response helper (headers, caching)
    svg/
      shared.ts          SVG primitives: card background, smoothed line paths, text wrapping, icon stat rows
      icons.ts            Small icon glyph registry shared by every card
      commitGraph.ts     Renders the contribution line chart
      streakCard.ts       Renders the streak + contributions card
      langCard.ts          Renders the top-languages bar chart
      repoCard.ts           Renders the repo/star/fork/follower stat card
      badgeCard.ts           Renders the achievements/badges grid
      topRepoCard.ts          Renders the top-contributed-repo card
    readme/
      types.ts           Block/BlockType/Template/FieldSchema shared types
      context.ts          Placeholder substitution ({{username}}/{{name}}/{{bio}}) + client-side GitHub profile lookup
      skillIcons.ts         Canonical skillicons.dev icon slugs (programmatically derived, not hand-typed) + validation
      socials.ts             Social platform presets (shields.io logo slugs, URL templates) for the Social Links block/widget
      iconPicker.ts            Shared searchable icon-grid modal controller — used by both the homepage and README Creator
      socialPicker.ts           Shared per-platform-input modal controller — used by both the homepage and README Creator
      blocks.ts                  Block type registry: heading, paragraph, embed, techstack, socials, image, badge, list, code, divider, raw
      templates.ts                 Starter templates — add a new one here to make it available in the editor
  pages/
    index.astro       Homepage: username form, live previews, embed snippets, customization panel
    readme-creator.astro   Profile README Creator: block editor, live preview, drag-and-drop, export
    commitgraph.ts    GET /commitgraph   -> image/svg+xml
    streakcard.ts     GET /streakcard    -> image/svg+xml
    langcard.ts       GET /langcard      -> image/svg+xml
    repocard.ts       GET /repocard      -> image/svg+xml
    badgecard.ts      GET /badgecard     -> image/svg+xml
    toprepocard.ts    GET /toprepocard   -> image/svg+xml
    techstack.ts      GET /techstack     -> image/svg+xml
  components/
    Layout.astro, Navbar.astro, Hero.astro, Footer.astro, WidgetPreview.astro
```

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `GITHUB_TOKEN` to a GitHub personal access token (no
special scopes needed for public data — a classic token with no scopes, or a
fine-grained token with public read access, both work). A token is required
because GitHub's GraphQL API — the only source for contribution-calendar
data — always requires an authenticated request, even for public data. This
is a single server-side token used to serve every visitor's request; it is
not tied to any individual visitor's GitHub account.

```bash
npm run dev       # http://localhost:4321
npm run build     # production build (outputs dist/)
npm run preview   # run the production build locally
```

The build uses `@astrojs/vercel`, so `vercel deploy` (or a Vercel Git
integration) works out of the box — just set `GITHUB_TOKEN` under the
project's Environment Variables in the Vercel dashboard, since `.env` is
never uploaded. `npm run build` / `npm run preview` locally use this same
adapter, producing a `.vercel/output` directory rather than a plain Node
server; that's expected and is what `vercel dev` / `vercel deploy` consume.

To self-host on your own server instead (Docker, a VPS, etc.), swap the
adapter in `astro.config.mjs` for `@astrojs/node` (`npm install
@astrojs/node`, `adapter: node({ mode: 'standalone' })`) — that produces a
plain `dist/server/entry.mjs` you run with `node`. For Netlify or Cloudflare,
swap in `@astrojs/netlify` or `@astrojs/cloudflare` the same way.

## Endpoints

All widget endpoints take `?ghname=<github-username>` (required),
`?theme=dark|light` (optional, defaults to `dark`), and `?accent=<hex>`
(optional, overrides the theme's brand color used for lines/icons/numbers —
omit the leading `#` or include it, both work). They always respond `200 OK`
with a valid SVG, even on failure (bad username, missing token, rate limit) —
the error is rendered as a themed message inside the image itself, since
browsers show a broken-image icon for any non-2xx `<img src>` response
regardless of body content.

| Endpoint | Extra params | Description |
|---|---|---|
| `/commitgraph` | `days` (7-90, default 30) | Line chart of daily contributions |
| `/streakcard` | — | Current streak, last-30-day total, all-time total |
| `/langcard` | `hide` (comma-separated language names) | Top languages by bytes across owned repos |
| `/repocard` | — | Public repos, total stars, forks, followers |
| `/badgecard` | — | 10 achievement categories (Commits, Contributions, Streak, Repositories, Stars, Forks, Pull Requests, Merged PRs, Code Reviews, Followers), each with Bronze/Silver/Gold tiers — 30 badges total |
| `/toprepocard` | — | The repository you've committed to the most, with its commit count, stars, forks, and language |
| `/techstack` | `icons` (required, comma-separated, e.g. `js,ts,react,docker`), `perline` (1-20) | A row of technology icons you pick — not personalized by `ghname`, since it's a static list you choose yourself |

`/techstack` proxies [skillicons.dev](https://skillicons.dev) (with an
in-memory cache) rather than shipping our own copy of ~240 icons; see
`src/lib/readme/skillIcons.ts` for the full valid icon list, which is
generated from that project's own icon directory rather than typed by hand.

The homepage's **Tech Stack** and **Social Links** cards both have a
"Configure" button that opens the same picker modal used in the README
Creator (`src/lib/readme/iconPicker.ts` / `socialPicker.ts`), so you can pick
icons or fill in social handles right from the widget grid — no dedicated
`/socials` endpoint exists, since a socials row is just several independent
shields.io badge images, so its "widget" is a multi-image preview rendered
straight from the same `socials` block type the README Creator uses (see
`getBlockType('socials')` in `src/pages/index.astro`), not a single proxied
image URL.

Example embeds:

```md
![My commit graph](https://your-domain.com/commitgraph?ghname=your-username)
![My achievements](https://your-domain.com/badgecard?ghname=your-username&accent=ff6b6b)
![My languages](https://your-domain.com/langcard?ghname=your-username&hide=html,css)
```

The homepage at `/` builds these snippets for you, lets you preview each
widget live, and includes a "Customize colors & languages" panel for the
`accent` and `hide` params.

## Profile README Creator

`/readme-creator` is a block-based editor for building the special README
that GitHub shows on your profile page (the one from a repo named exactly
`your-username/your-username`). It's a separate page from the widget
homepage, linked from the navbar and from a CTA button below the widget grid.

- **Templates** — pick a starting point (Simple Profile, Full Stats
  Dashboard, Developer Card, Minimalist, or a blank canvas) from
  `src/lib/readme/templates.ts`. To add a new one, add an object to the
  `TEMPLATES` array there — it needs an `id`, `name`, `description`, and a
  `build()` function returning an ordered list of blocks. It shows up in the
  editor's template picker automatically.
- **Blocks** — the README is modeled as an ordered list of typed blocks,
  defined in `src/lib/readme/blocks.ts`. Each block type declares its own form
  fields and how to render itself as both Markdown (for export) and HTML (for
  the live preview) — add a new block type by adding one entry to the
  `BLOCK_TYPES` array.
  - **Every GitHub-data widget has its own dedicated, directly-addable block**
    (Commit Graph, Streak Card, Top Languages, Repository Stats,
    Achievements, Top Contributed Repo) — these are generated from the
    `WIDGETS` registry by `createWidgetBlockType()` rather than hand-written,
    so adding a new widget to `src/lib/widgets.ts` automatically gives it its
    own block here too. There's also a generic **Widget Embed (any)** block
    with a dropdown, kept around for switching a single block between
    widgets without re-adding one.
  - Every widget block (plus the generic embed and Tech Stack Icons) has a
    **Size** slider (40%-160% of the widget's natural width). Since Markdown's
    `![]()` syntax can't set an image's display size, these blocks emit a raw
    `<img width="…">` tag instead — GitHub renders that fine — with the pixel
    width computed from each widget's real dimensions (and, for Tech Stack
    Icons, from skillicons.dev's own icon-grid layout math, replicated in
    `skillIconGridWidth()`), so 100% always matches the widget's actual size.
  - **Tech Stack Icons** opens a searchable picker (`src/lib/readme/skillIcons.ts`)
    over ~240 language/framework/tool icons from skillicons.dev; click to
    toggle each one, then it renders via the `/techstack` widget.
  - **Social Links** opens a picker (`src/lib/readme/socials.ts`) listing ~19
    platforms (GitHub, X, LinkedIn, Instagram, YouTube, Discord, etc.) — fill
    in a username/handle/URL for the ones you want, and it renders clickable
    shields.io badges with each platform's brand icon and color.
  - Plus the generic building blocks: heading, paragraph, image, badge, list,
    code, divider, and raw Markdown as an escape hatch.
  - The Tech Stack and Social Links pickers are also available directly from
    the homepage's widget cards via a "Configure" button, so you don't have
    to go through the README Creator just to grab one embeddable image/badge
    row.
- **Personalization** — entering a GitHub username and clicking "Load GitHub
  info" fetches the public profile directly from `api.github.com` in the
  browser (no server round trip, no token needed) and fills in `{{name}}` and
  `{{bio}}` placeholders used by the templates; `{{username}}` always tracks
  the username field directly.
- **Widget embed blocks** pull from the same widget registry
  (`src/lib/widgets.ts`) as the homepage, so the generated embed URLs are
  always correct and stay in sync if a widget's params change.
- **Editing** — add, delete, reorder (drag-and-drop or the ↑/↓ buttons), and
  edit blocks; the live preview and Markdown source update as you type. The
  draft (blocks + username) is saved to `localStorage` automatically.
- **Export** — "Copy Markdown" copies the generated README to your
  clipboard; "Download README.md" saves it as a file, ready to commit to your
  `your-username/your-username` repo.

## Notes on data

- Contribution totals, commit counts, review counts, and per-repository
  commit tallies are all computed in a single batched GraphQL query that
  fetches `contributionsCollection` one calendar year at a time (from account
  creation to now) and aggregates the results, since GitHub caps each
  `contributionsCollection` query to a one-year window.
- Streaks are computed from the full daily contribution history; a day with
  zero contributions breaks the streak unless that day is today (which may
  not be over yet).
- The top-contributed-repo card ranks repositories by `commitContributionsByRepository`
  (your commits to that repo across all years), which includes repos you
  don't own — commits to org or third-party repos count too.
- Merged/opened PR counts, issue counts, and "repositories contributed to"
  come from direct `totalCount` fields on the user (no year-by-year looping
  needed for those).
- Responses are cached in memory (30-60 minutes depending on endpoint) to
  keep well under GitHub's API rate limits when a widget is embedded on a
  popular page. This is per-process; run one server instance, or swap in a
  shared cache (Redis, etc.) if you scale out.
