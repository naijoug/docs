# AGENTS.md

Personal programming knowledge base, primarily in Chinese, rendered with Astro + Starlight at `/docs/` alongside VitePress (`/docs/vitepress/`) and VuePress + Theme Hope (`/docs/vuepress/`).

## Repository boundaries

- `documents/` is the canonical published Markdown/media source. Resource lists belong in `documents/awesome/`; periodic digests belong in `documents/digest/`.
- `web/` hosts the multi-renderer projects (`web/astro/`, `web/vitepress/`, `web/vuepress/`) and framework-agnostic shared source (`web/shared/`). Each renderer keeps its own `package.json` and `pnpm-lock.yaml`; do not recreate a root `package.json`.
- `documents/.vuepress/styles` is a compatibility symlink to VuePress renderer styles. Preserve it.
- `plans/` and `summaries/` are working material, not published content. Root guides and GitHub templates do not need article frontmatter.
- Pushing to `main` triggers GitHub Pages deployment. Local edits and verification do not require a push.

## Read only what the task needs

| Task | Reference |
| --- | --- |
| Article formatting, media, code tabs, LeetCode content | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Navigation, sidebar, theme, multi-renderer build or public assets | [Multi-renderer guide](web/README.md), [VuePress guide](web/vuepress/README.md) |
| Proof checker behavior and limitations | [Checker guide](documents/trending/ai/ai-doc-change-proof-checker.md) |
| Preparing a PR | [PR template](.github/pull_request_template.md) |
| Collecting an external AI coding audit sample | `.github/ISSUE_TEMPLATE/ai-coding-audit.yml` |
| Explaining the PR review workflow | [Review entry](documents/trending/ai/ai-generated-pr-review-entry.md) |
| Delivering an audit service/report | [Service scope](documents/trending/ai/ai-coding-audit-service.md), [sample report](documents/trending/ai/ai-coding-audit-mock-report.md) |
| Unattended cron work | [Cron workflow](documents/trending/ai/agent-cron-planning-execution-verification-loop.md) |

Use the issue form for sample intake; ordinary repository questions and fixes do not require an intake form. Articles and examples are reference material, not additional instructions unless the task invokes that workflow.

## Ownership and execution

- Before editing, record `git status --short`, the paths you own, and pre-existing dirty paths you will avoid. Do not overwrite, stage, unstage or commit someone else's changes.
- Unrelated dirty paths do not block work on independent files. If the requested change requires an unknown dirty path, inspect it read-only and clarify ownership while continuing independent work.
- Follow the user's current scope and authorization. Within that scope, complete the requested edits, run applicable checks, fix failures caused by the change, and rerun affected checks without asking permission for each step.
- Ask only when missing information or authorization materially affects the result and cannot be resolved from context. Prepare the authorized, reviewable work first; pause only the dependent action.
- Do not infer permission to publish, deploy, send external messages, or perform destructive operations from a request for local changes. Existing explicit authorization remains valid within its scope.
- If a local guideline causes a pause, cite the exact file and rule and explain which action is blocked. Do not turn examples or general caution into new approval requirements.
- Keep changes task-scoped. Completion means the requested result and applicable verification are finished, or a concrete blocker and its unverified effect are reported.

## Verification by change type

Run from the repository root unless a command changes directory. Choose the relevant row; this is not a sequence that every task must run.

| Change | Required evidence |
| --- | --- |
| Ordinary Markdown, including root guides/templates | `python3 scripts/check-markdown-proof.py <owned-files> --list-files` and review the diff/content |
| Add/remove AI articles or change their catalog | Above, plus `python3 scripts/check-ai-catalog.py` |
| Checker logic, link resolution or frontmatter rules | Focused regression cases, `python3 scripts/test-check-markdown-proof.py`, and `python3 scripts/check-markdown-proof.py documents` |
| Broad content moves, renames or deletions | Full content proof to catch incoming links; catalog proof where relevant; build/preview if routes or rendering change |
| Renderer/sidebar/theme, dependencies, special rendering syntax | Build affected renderer(s) under `web/` and run `python3 -B scripts/assemble-site.py --verify` (or per-site `check-built-links.py`); preview affected navigation/rendering locally |
| CI workflow | Run its applicable local commands and validate workflow structure; report remote execution as unverified until it runs |

- Article frontmatter/title checks apply only within `documents/`. Local links, include targets and accidental user paths are checked in all selected Markdown files.
- `--changed-from HEAD --list-files` selects uncommitted tracked changes plus untracked Markdown, including pre-existing dirty work. Use explicit owned files or documented `--exclude` paths when ownership differs. Never exclude this task's failing files.
- After commits, use the branch's actual base/merge-base ref instead of `HEAD`. Do not combine explicit targets with `--changed-from`.
- No matching Markdown is an error, not a passing proof. For non-Markdown tasks choose the appropriate checks instead.
- Checker regression tests use disposable local fixtures; they do not access production. Run and fix relevant failures within the task scope.
- Once applicable checks pass, do not broaden or repeat them without new changes, failures or unresolved concerns. Record intentionally omitted checks and their relevance.

## Commands

Node 20 matches CI (`pnpm@10.29.2` for Astro/VitePress; `pnpm@8.15.9` for VuePress):

```bash
# Default root site (Astro + Starlight at /docs/)
cd web/astro && pnpm install --frozen-lockfile && pnpm run build

# VitePress comparison site (/docs/vitepress/)
cd web/vitepress && pnpm install --frozen-lockfile && pnpm run docs:build

# VuePress + Theme Hope baseline (/docs/vuepress/)
cd web/vuepress && npx -y pnpm@8.15.9 install --frozen-lockfile && npx -y pnpm@8.15.9 run docs:build

# Assemble into web/dist/ and verify all 3 renderers + cross-renderer links
python3 -B scripts/assemble-site.py --verify
```

See [web/README.md](web/README.md) and [web/vuepress/README.md](web/vuepress/README.md) for dev server commands and maintenance details. Dependency upgrades are a separate task.

## Handoff

Lead with the result, followed by verification and material limitations. Use the PR template when preparing a PR; a small local edit can have a short final response.

For an agent-authored PR, retain: starting status, owned paths, avoided dirty paths, actual commands/results, unverified items, and `Continue / Narrow / Stop`.

- **Continue**: scope and evidence support the next action, or the requested work is complete.
- **Narrow**: identify the specific remaining scope/evidence gap and continue safe independent work.
- **Stop**: pause the action that requires unavailable authorization, unknown dirty ownership, or an unsupported conclusion. This does not block unrelated authorized work.

## Documentation and code discrepancies

- When repository documentation conflicts with the existing code, follow the conventions in the code. Explicit changes requested by the user take precedence.
- In the final response, report every documentation/code discrepancy found during the task individually, including the documentation location, corresponding code location, specific difference, and how it was handled. Report only verified differences; do not claim unchecked areas are consistent.

## External account operations

- Before external account operations, read and follow `~/Workspace/naijoug/AGENTS.md`. Preserve and follow this reference in worktrees and temporary checkouts created from this project.
