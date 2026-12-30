# Working rules for this repository

These apply to every AI tool and person working here, on all future changes.
Design decisions live in `DESIGN_SYSTEM.md` and `DESIGN_LANGUAGE.md`.

## Commits

1. Use Conventional Commits: `type(scope): description`.
   - Types: `feat`, `fix`, `style` (visual only), `content` (copy, media),
     `refactor`, `perf`, `docs`, `chore`.
   - Scopes: `home`, `projects`, `case-study`, `about`, `teaching`, `desk`,
     `dock`, `settings`, or a project id such as `money-map`.
   - Example: `fix(projects): remove gap above a tapped project on phones`
2. One logical change per commit: a whole feature or fix, not every small
   step. Wait until the owner says it is done. A later touch-up to a commit
   that isn't pushed yet is folded into it (amend); once pushed, it becomes
   a new commit. Split unrelated changes when practical.
3. Read the actual `git diff` before writing the message. Describe what the
   diff does, not what was planned.
4. For substantial changes, add a body: what changed, why, and how it was
   checked. Never invent a reason or a test result. If the reason is unknown
   or nothing was tested, leave it out or say so.
5. No version number in front of routine commits.

## Releases

6. Releases are separate from routine commits:
   - A release commit, `chore(release): vX.Y.Z`, only bumps the version in
     `package.json`, `package-lock.json`, `src/lib/siteMeta.js`,
     `src/lib/pageContext.js` (EN and ZH) and `DESIGN_SYSTEM.md`, dates the
     entry in `CHANGELOG.md`, and rebuilds `dist/`.
   - Changes come from several tools and conversations. Before a release,
     compare the changelog with the whole diff since the last one
     (`git diff <last release>..HEAD`), not with one conversation.
   - It is marked with the git tag `vX.Y.Z`; release notes come from the
     matching changelog entry.
   - The owner chooses the version number.
7. Keep `CHANGELOG.md` current (Added, Changed, Fixed; Removed if needed).
   Add what a visitor would notice to `Unreleased` in the same commit. `src/lib/releaseNotes.js` is the
   plain-language version shown on the site (EN and ZH): add each release
   there too. Reasons must come from the owner.
   From v3.4.6 on, `CHANGELOG.md` entries end with a link to their commit,
   `([abc1234](https://github.com/qinlyismoon/qinlyismoon.github.io/commit/abc1234))`,
   added by the next commit or the release commit, since a commit can't
   contain its own hash. On the site, `releaseNotes.js` lists
   them in `commits` for every release after v3.4.6. Don't add hashes to
   older entries.

## Safety

8. Use a separate branch for major experiments or risky changes.
9. Never commit credentials or secrets. The repository is public.
   Leave out local working files too: `Claude outputs/`,
   `public/__ln-preview/`, `*.backup-*`, `_to_delete/`.
10. Never rewrite published history. Ask the owner before pushing, merging,
    tagging or publishing a release. Pushing `main` deploys the live site.
