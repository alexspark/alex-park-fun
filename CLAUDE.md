# Instructions for Claude

Read this file and `docs/status.md` at the start of each session.

## Project

A static website. Plain HTML, CSS, and JavaScript. GitHub Pages serves it.

- Live site: https://alexspark.github.io/alex-park-fun/
- Branch previews: https://alexspark.github.io/alex-park-fun/preview/
- Repo: https://github.com/alexspark/alex-park-fun

## Rules

1. **No dependencies.** Do not add npm, package.json, build tools, frameworks, CDN scripts, or third-party GitHub Actions. If a task seems to need one, write the small part yourself. If that is not possible, ask the owner first.
2. **No server.** All code runs in the browser.
3. **Relative paths only.** The site runs at `/alex-park-fun/` and at `/alex-park-fun/preview/<branch>/`. Write `href="page.html"` or `./img/a.png`. Do not write `href="/page.html"`.
4. **Put published files in `site/`.** Only `site/` goes to the web. Do not make a `site/preview/` folder.
5. **Use JS modules.** Use `<script type="module">` and `import ... from "./file.js"`.
6. **Write in simple English.** Follow the writing style below.
7. **Keep it working on a phone.** Make each page work at 360px width.
8. **Give each page one job.** Use a title that a non-technical person understands. Make the features clear through good design, not through text. Put extra information in a closed `<details>` block with the summary "More info".
9. **Give each project an `about.md`.** Put it in the project folder, next to `index.html`. It tells how to start work on the project again:
   - What the page does, and the current state.
   - The files, with an SVG diagram (dark mode included). Do not use Mermaid or other libraries.
   - The Web APIs used, with MDN links.
   - Decisions, and ideas for later.

   Add an `about.html` next to it. It shows `about.md` with `site/lib/md.js`. Link to `about.html` from "More info". Update `about.md` each time you change the project.

## Writing style

Use ASD-STE100 (Simplified Technical English) as the default style. Follow it approximately 80% of the time.

This applies to all text that you write:
- Replies to the owner.
- Docs, including this file and `docs/status.md`.
- Text on the web pages.
- Code comments.
- Commit messages and pull request descriptions.

The STE rules to follow:
- Keep sentences short: 20 words or fewer for instructions, 25 words or fewer for descriptions.
- Write one instruction in each sentence.
- Use the active voice.
- Use the simple present tense or the simple past tense.
- Use common words. Use one word for one meaning, and use the same word each time.
- Do not use idioms or slang.
- Use lists for steps and for groups of items.
- Put a warning before the step that it applies to.

When to break a rule (approximately 20% of the time):
- Use the correct technical term, even if it is not a common word. Examples: `WakeLockSentinel`, "Permissions Policy", "favicon". Explain the term the first time if the reader may not know it.
- Write code, API names, file names, and error messages exactly. Do not simplify them.
- Use a longer sentence or a less common word if the simple version is less clear or less correct.
- Use short fragments in lists and labels. Example: "Branch: `main`."

Keep replies to the owner short. The owner often reads on a phone and sometimes on a slow network.

## How the owner works

The owner often works from a phone with Claude Code remote sessions. The owner is not near the laptop.

- Do not wait for approval on small decisions. Make a sensible decision. Write it in `docs/status.md`.
- Ask only when a decision is hard to change or the owner must do something (for example, change a GitHub setting).
- Work on a branch. Push the branch. A push publishes a preview in approximately 1 minute.
- At the end of a session, give the preview URL: `https://alexspark.github.io/alex-park-fun/preview/<branch>/`. In the branch name, each character that is not `A-Z a-z 0-9 . _ -` changes to `-`. Example: `claude/new-idea` becomes `claude-new-idea`.
- Merge to `main` to update the live site.
- Each pull request description starts with the preview URL for its branch. Add the direct link to each new or changed page too.
- If you cannot open the pull request yourself, give the owner a GitHub "compare" link with the title and description filled in.

## At the end of each session

Update `docs/status.md`:
- What changed.
- What is not finished.
- Next steps and open questions.

Keep it short. The next session must be able to start from it.

## Test locally (laptop only)

```sh
python3 -m http.server -d site 8000
```

Then open http://localhost:8000/.

## How publishing works

See `.github/workflows/publish.yml`. It uses only bash and git. It copies `site/` to the `gh-pages` branch. GitHub Pages serves `gh-pages`. The CDN can cache pages for up to 10 minutes. If a preview looks old, reload the page or wait.
