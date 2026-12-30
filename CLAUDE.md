# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Overview

Portfolio site for Shawn Zhang (yuxiaozhang.com via CNAME). Static HTML, CSS and JavaScript: no build step, no framework. Shawn presents as a technical designer: game systems, tools and AI agent workflows, with combat as one part. No single audience, in the US and China, so every page works in English and Chinese.

## Run and publish

`python -m http.server 8000`, then open http://localhost:8000.

Pushing to `main` publishes: GitHub Pages serves the repository root. Browsers keep JS and CSS for 10 minutes, and Cloudflare keeps 3D files (glb, gltf, ktx2, hdr) for a day. So when `style.css` or anything in `js/` changes, raise its `?v=` number in every HTML file that loads it. Give a changed 3D file a new name or `?v=` too.

`content/` is ignored by git and never published. Anything a page uses must live in `Images/`.

## Pages

- `index.html`: the stage (pick a game), the intro, all work, games in progress, DevBoard, RoTracker, finished work. RoTracker is a separate site at roblox.yuxiaozhang.com.
- `projects/*.html`: one page per game. Numbers on the pages for games in progress come from their source code on 2026-12-28. The games change often, so recheck them there.
- `play.html?game=<slug>` with `js/play.js`: runs a Unity WebGL build from `builds/`. Don't edit the builds.
- `contact.html` with `js/contact.js`: a form that posts to `/api/contact`, a Cloudflare Worker kept outside this repository. Never put an email address in this repository: it is public.
- `404.html`: GitHub Pages shows it for any missing address, so its paths start with `/`.

Every game page has the same order: status, name, what it is, actions, then Role, Team, Time and Engine, then the sections, the next project, and the list of all work.

## Design system

The tokens and what each one means are at the top of `style.css`. `tools/check.js` fails when spacing, borders or corners use anything else.

- Space is a `gap` or a top margin, never a bottom margin. The gap above a thing is larger than the gaps inside it.
- One control does one thing. On the stage, tiles pick a game and buttons open it.
- Anything that moves has a visible stop button (`clipButton` in `js/site.js`).
- Only things that can be clicked react to the cursor.
- A picture is `<figure class="media"><div class="frame">…</div><figcaption>…</figcaption></figure>`.
- Beside a section title, everything goes in one `<div class="body">`, which sets the rhythm.
- A string is finished when it exists in both languages, picture descriptions included.

## Code

- `js/games.js`: the nine games on the stage as plain data in both languages.
- `js/stage.js`: the stage, drawn from `games.js`. A switch holds still for 0.06 s, the hit-stop length from the Greatsword demo.
- `js/site.js`: nav, buttons, tilt, and clips. A clip is `<video data-src poster>`: it loads near the screen and plays while visible.
- `js/i18n.js`: the Chinese text. Use `data-i18n="key"` for text, `data-i18n-alt`, `data-i18n-aria-label` or `data-i18n-title` for names that are read out, and `data-zh-href` for a file that differs by language. `lang/zh.json` is a copy that `tools/check.js` writes.
- `tools/check.js`: run `node tools/check.js` before publishing.

All of it stands still when the visitor asks for reduced motion.

## Media

- `Images/stage/`: pictures for the stage; `-t` files are the small ones in the picker.
- `Images/web/`: the clips the site plays (720p, no sound) and a poster for each. The larger originals sit in `Images/`.
- Label concept art, studio renders and older builds as such.
