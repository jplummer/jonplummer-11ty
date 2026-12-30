# Project: jonplummer-11ty

Personal blog built with Eleventy (11ty) and Nunjucks templates.

## Key principles

- Assume Eleventy works correctly until proven otherwise — most Eleventy issues are misunderstandings
- Testing is required for every change
- Ask before implementing custom JavaScript workarounds

## Side project status

Status values on `/sides/` pages are a controlled list: `SIDE_STATUSES` in `scripts/utils/validation-utils.js`, enforced by `scripts/test/frontmatter.js`. Adding a status means editing that array and its rationale comment. Checks that run without a full build: `node scripts/test-runner.js frontmatter|markdown|spell`.

## Design records

Write plans to `docs/designs/plans/YYYY-MM-DD-<feature>.md` and specs to `docs/designs/specs/YYYY-MM-DD-<topic>-design.md`. Ad-hoc reports and audits go in `docs/designs/scratch/`, which is gitignored.

The superpowers `writing-plans` and `brainstorming` skills default to `docs/superpowers/`, and both say user preferences override that default. This section is that preference — no conflict to resolve. Don't try to fix it in the skills instead: their `SKILL.md` files ship from a plugin cache keyed by version, so edits there are discarded on the next update. `pnpm run test design-docs-location` fails if `docs/superpowers/` comes back.

## Efficiency

### Batch Similar Changes
When fixing multiple similar issues (like updating multiple test cases):
1. First, analyze ALL instances that need fixing
2. Consider the simplest possible change(s) that will accomplish the desired goal. Prefer making use of the native capabilities of included packages rather than re-implementing variations of the same functionality or bringing in additional libraries unless strictly necessary.
3. Make ALL changes in a single batch using parallel tool calls
4. Then verify the results (run tests, linters, etc.)

Do NOT fix issues one-at-a-time with verification steps in between unless:
- Later changes depend on the results of earlier changes
- You need to verify your understanding of the pattern before proceeding

### Minimize Verification Loops
- Read/analyze files in parallel when possible
- Make all independent edits in one batch
- Run expensive operations (tests, builds) only after all changes are complete

## Rules

Project rules live in `.agents/rules/*.md`. Write and edit them there. Claude Code loads them through links in `.claude/rules/`, and it only loads files ending in `.md`.

To add a rule, write `.agents/rules/<name>.md`, then link it:

  ```sh
  ln -s ../../.agents/rules/<name>.md .claude/rules/<name>.md
  ```

Rules load in every session unless their front matter has `paths:`, which scopes a rule to matching files.

## Reference docs

Read these when the task calls for them. They aren't loaded up front.

- `docs/commands.md` – before running build, deploy, or any pnpm script other than `test`
- `docs/authoring.md` – before writing or editing a post, front matter, redirects, short links, or portfolio lists
- `docs/tests.md` – before adding or changing a test, or when a test fails
- `docs/designs/font-stack-exploration.md` – when working on fonts or `/type/`
