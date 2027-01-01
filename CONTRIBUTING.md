# Contributing to markdown-fences

Thanks for contributing! This guide is the operational contract for both **human
developers** and **AI coding agents** working in `@psenger/markdown-fences`.

## Before you start

Read these repository files before opening an issue or pull request:

- [README.md](./README.md) — package overview, installation, and API reference
- [CHANGELOG.md](./CHANGELOG.md) — release history
- [LICENSE](./LICENSE) — MIT license terms
- [CODEOWNERS](./.github/CODEOWNERS) — sole owner and reviewer (`@psenger`)
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — direct dependency licenses

No `CODE_OF_CONDUCT.md`, `SECURITY.md`, or `AGENTS.md` exists in this
repository yet.

## Raising issues and logging bugs

Raise an issue using the [GitHub issue templates](https://github.com/psenger/markdown-fences/issues/new/choose)
before starting work:

- **Bug report** ([`.github/ISSUE_TEMPLATE/bug_report.md`](./.github/ISSUE_TEMPLATE/bug_report.md)) —
  automatically applies the `bug` label. Include reproduction steps, expected vs.
  actual behavior, Node.js/package version, and relevant logs or test output.
- **Feature request** ([`.github/ISSUE_TEMPLATE/feature_request.md`](./.github/ISSUE_TEMPLATE/feature_request.md)) —
  automatically applies the `enhancement` label. Include the problem statement,
  proposed behavior, and acceptance criteria.

> **Security vulnerabilities:** Do **not** open a public issue. Because there
> is no `SECURITY.md` yet, report vulnerabilities privately through GitHub
> Security Advisories on this repository.

## Feature and bug workflow

Every change requires an issue approved by `@psenger` ([CODEOWNERS](./.github/CODEOWNERS))
before implementation begins.

```mermaid
flowchart LR
  A["Open issue"] --> B["CODEOWNERS triage<br/>and approval"]
  B --> C["Cut branch<br/>from master"]
  C --> D["Implement + tests<br/>(failing test first for bugs)"]
  D --> E["Run lint, tests,<br/>audit, and diff scan"]
  E --> F["Open PR with<br/>Closes #n"]
  F --> G["Review + CI<br/>(Node.js CI & CodeQL)"]
  G --> H["Merge to master<br/>(branch deleted)"]
  H --> I["Release & sync<br/>master to dev"]
```

- **New feature:** open a feature request → get `@psenger` approval → cut a
  branch from `master` → implement with unit tests and doc updates → open PR →
  pass CI and review → merge.
- **Bug fix:** open a bug report → reproduce with a failing test first → cut a
  branch from `master` → apply the minimal fix → verify all checks pass → open
  PR → merge.

## Branching strategy, cutting branches, and commit conventions

- **Model:** **GitHub Flow** with an optional long-lived `dev` integration
  branch.
- **Default branch:** `master` (optional integration branch: `dev`).
- **PR merge methods:** merge commit, squash, and rebase are all enabled on
  GitHub. Merged head branches are deleted automatically
  (`deleteBranchOnMerge: true`).
- **Commit messages:** short, imperative summaries referencing the issue or PR
  where helpful (no enforced Conventional Commits linter is configured).

### How to cut a branch

Sync `master` and branch using the issue number in kebab-case:

```bash
git checkout master
git pull origin master
git checkout -b <issue-number>-<short-kebab-description>
```

Example: `git checkout -b 54-docs-assets-readme-contributing`.

### Active GitHub ruleset (`main`, ID `11183746`)

Verified against GitHub repository settings on `~DEFAULT_BRANCH` (`master`):

- Blocks branch deletion and non-fast-forward force pushes.
- Requires pull requests with **1 approving review** (`dismiss_stale_reviews_on_push: true`).
- Requires extra approval for unattributed changes.
- `require_code_owner_review` is currently `false` (all paths still list `@psenger`
  in [CODEOWNERS](./.github/CODEOWNERS)).
- Repository admins can bypass the ruleset.
- Classic branch protection on `master` is not configured; protection is
  enforced via the ruleset above.

## Getting started with development

### Prerequisites

- **Node.js `>=22`** (pinned to `v22` in [`.nvmrc`](./.nvmrc) and `22.x` in CI)
- **npm** matching your Node 22 installation

Note that [`.npmrc`](./.npmrc) enables `engine-strict=true` and
`ignore-scripts=true` for supply-chain hardening, so dependency lifecycle
scripts do not run automatically during install.

### Setup and local verification

```bash
git clone https://github.com/psenger/markdown-fences.git
cd markdown-fences
npm ci
npm run test:lint
npm test
npm run security:audit
```

### Opening a pull request

1. Confirm your branch is linked to an approved issue and keep the diff minimal.
2. Run all verification commands (including `npm run security:scan`).
3. Open a pull request against `master` (or `dev` for optional integration
   testing) and include `Closes #<issue-number>` in the description.
4. Explain *why* each file changed. External pull requests require maintainer
   approval before CI workflows run and are reviewed line by line.

## Agentic SDLC

There is no dedicated `AGENTS.md`, `CLAUDE.md`, or `.agent-os/` configuration
in this repository yet. AI coding agents contribute under the same rules as
humans, following four phases:

1. **Plan:** read the approved issue and inspect the relevant code/docs.
2. **Implement:** work on a branch cut from `master` with minimal, scoped edits.
3. **Verify:** run `npm run test:lint`, `npm test`, `npm run security:audit`,
   and `npm run security:scan`.
4. **Review:** open a PR linking the issue and summarize changes and test output.

### Approval boundaries

- **Autonomous:** reading the repo, writing tests, editing scoped source/docs on
  a feature branch, running local verification scripts.
- **Requires `@psenger` approval:** adding/upgrading dependencies or editing
  `package-lock.json`, modifying `.editorconfig`, `eslint.config.mjs`, `.npmrc`,
  or `.github/workflows/*`, merging pull requests, tagging releases, and
  publishing to npm.

## Specs and artifacts

No formal `specs/`, `rfcs/`, or `adr/` directory is configured; issues serve as
the lightweight spec record (`draft → approved → implemented → archived` via
GitHub issue/PR state).

| Path | Purpose | Git status |
| --- | --- | --- |
| `dist/` | Built CJS (`index.js`) and ESM (`index.mjs`) bundles | Gitignored (rebuilt on `npm run build` / `npm test`) |
| `coverage/` | Jest coverage reports | Gitignored |
| `docs/` | Generated JSDoc HTML output (`npm run build:docs`) | Committed |
| `docs/assets/` | Hero and social preview SVGs/PNGs | Committed |
| `tutorials/` | Markdown tutorials consumed by JSDoc | Committed |
| `.DS_Store` | macOS Finder metadata | Gitignored |

## Documentation layout and naming conventions

Keep documentation single-source-of-truth — link rather than duplicate:

- [README.md](./README.md) — user-facing landing page, install, usage, and API
- [CONTRIBUTING.md](./CONTRIBUTING.md) — SDLC, gates, and release contract
- [CHANGELOG.md](./CHANGELOG.md) — generated by `auto-changelog` during release
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — generated by
  [`scripts/build-license-section-readme.js`](./scripts/build-license-section-readme.js)
- `docs/assets/` — `kebab-case` image assets (`hero.svg`, `hero.png`,
  `github-social-preview.svg`, `github-social-preview.png`)
- `tutorials/` — `kebab-case.md` files (e.g. `tutorials/basic-usage.md`)

## Testing, quality gates, and Definition of Done

Testing combines **unit tests**, **Jest snapshots**, and **native Node.js
ESM/CJS entry-point integration tests**. Bug fixes should start with a failing
test that reproduces the bug. Because tests run against the compiled bundles in
`dist/`, `npm test` runs `npm run build` first.

### Local verification commands

| Command | Purpose |
| --- | --- |
| `npm run test:lint` | ESLint across `src/index.js`, `src/index.mjs`, `test/entry-points.mjs`, and `scripts/scan-diff.mjs` |
| `npm test` | Rebuilds `dist/`, runs `node --test test/entry-points.mjs`, and runs Jest on `src` |
| `npm run test:cover` | Jest with coverage report (do not decrease coverage) |
| `npm run security:audit` | Runs `npm audit --audit-level=high && npm audit signatures` |
| `npm run security:scan` | Scans git diff for risky patterns, secrets, and invisible Unicode (e.g. `node scripts/scan-diff.mjs --range master..HEAD`) |
| `npm run build:docs` | Regenerates JSDoc HTML under `docs/` from `src/index.js` and `tutorials/` |

### CI workflows

- [`Node.js CI`](./.github/workflows/test.yml) (Node `22.x`): runs `npm ci`,
  `npm run security:audit`, `npm run test:lint`, `npm test`, and uploads
  coverage to Codecov.
- [`CodeQL`](./.github/workflows/codeql.yml): runs static security analysis.

### Definition of Done (DoD)

- [ ] Linked issue is approved by `@psenger` and PR includes `Closes #<n>`.
- [ ] All tests pass (`npm test`), coverage has not decreased, and new behavior
  or bug fixes include tests.
- [ ] `npm run test:lint`, `npm run security:audit`, and `npm run security:scan`
  pass.
- [ ] Documentation (`README.md`, `CONTRIBUTING.md`, `THIRD_PARTY_NOTICES.md`,
  `docs/`) is updated and maintained as needed.
- [ ] Changes are surgical and strictly scoped to the linked issue, with no
  unapproved dependency/lockfile edits or committed `dist/`/`.DS_Store` files.

## Deployment, artifact storage, and distribution

Releases are performed manually by the maintainer and published to **npm** as
[`@psenger/markdown-fences`](https://www.npmjs.com/package/@psenger/markdown-fences).
The published tarball includes `dist/` via `"files": ["dist"]` in
[`package.json`](./package.json).

### Security & supply-chain rules

- Do not add or upgrade `dependencies`, `devDependencies`, `overrides`, or
  `package-lock.json` unless approved in the linked issue.
- Avoid obfuscated code, invisible Unicode/bidirectional characters, unexpected
  network/shell calls, or new npm lifecycle scripts.
- Never commit secrets or tokens (Secret Scanning and Push Protection are on).
- External contributions adapted onto a controlled branch retain credit via a
  `Co-authored-by` commit trailer.

### Release checklist

1. Ensure all changes are merged to `master` via pull request.
2. Refresh docs if API or dependencies changed:
   - Regenerate API section in `README.md`: `npx jsdoc2md ./src/index.js -d 3`
     (paste between the `Start Generated by documentation.js` / `Stop Generated`
     comments).
   - Regenerate TOC in `README.md`: `npx markdown-toc README.md`.
   - Rebuild notices: `node ./scripts/build-license-section-readme.js`.
   - Regenerate HTML docs: `npm run build:docs` (note: `npm test` calls `clean`,
     which deletes `docs/`, so regenerate `docs/` afterward if needed).
3. Switch to your npm publish profile if using `npmrc` (e.g., `npmrc public`).
4. On `master`, bump the version and update `CHANGELOG.md` via `auto-changelog`:
   ```bash
   npm version patch -m "chore: release %s"
   ```
   (Use `minor` or `major` as appropriate.)
5. Because `.npmrc` sets `ignore-scripts=true`, run the audit and build
   explicitly before publishing (or pass `--ignore-scripts=false`):
   ```bash
   npm run security:audit && npm run build
   npm publish --access public
   ```
6. Sync `master` back into `dev` and push `dev` to `origin`.

> **Future improvement:** When publishing moves from local machines to GitHub
> Actions on version tags, switch to `npm publish --provenance --access public`
> with npm Trusted Publishing for cryptographic provenance verification.
