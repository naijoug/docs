#!/usr/bin/env python3
"""Regression tests for check-markdown-proof.py.

The checker is a small stdlib-only gate, so the tests are stdlib-only too. They
exercise both the importable functions and the CLI path that agents use in run
notes.
"""

from __future__ import annotations

import importlib.util
import subprocess
import sys
import tempfile
from pathlib import Path

SCRIPT = Path(__file__).with_name("check-markdown-proof.py")


def load_checker():
    spec = importlib.util.spec_from_file_location("check_markdown_proof", SCRIPT)
    if spec is None or spec.loader is None:
        raise RuntimeError("cannot load check-markdown-proof.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def valid_page(title: str = "Valid") -> str:
    return f"""---
title: {title}
icon: robot

---

# {title}

See [README](README.md).
"""


def test_valid_page_and_relative_link(checker, root: Path) -> None:
    page = root / "documents/trending/ai/README.md"
    write(page, valid_page("AI Index"))

    issues = checker.check_file(page, root)
    assert issues == [], [issue.render(root) for issue in issues]

    files, missing = checker.collect_markdown_files(["documents/trending/ai"], root)
    assert missing == []
    assert files == [page.resolve()]


def test_published_pages_still_require_frontmatter_and_title(checker, root: Path) -> None:
    page = root / "documents/README.md"
    write(page, "# Published index\n")
    assert [issue.message for issue in checker.check_file(page, root)] == ["missing YAML frontmatter"]
    write(page, "---\nicon: book\n---\n\n# Published index\n")
    assert [issue.message for issue in checker.check_file(page, root)] == ["frontmatter missing title"]


def test_repository_guides_do_not_require_article_metadata(checker, root: Path) -> None:
    for rel in [
        "AGENTS.md", "README.md", "CONTRIBUTING.md",
        ".github/pull_request_template.md", "web/vuepress/README.md", "plans/change.md",
    ]:
        page = root / rel
        write(page, "# Repository guide\n")
        assert checker.check_file(page, root) == [], rel
    # Non-article frontmatter may describe something other than a page title.
    skill = root / ".agents/skills/example/SKILL.md"
    write(skill, "---\nname: example\ndescription: A scoped workflow.\n---\n")
    assert checker.check_file(skill, root) == []


def test_account_guide_exception_is_limited_to_root_directive(checker, root: Path) -> None:
    guide = root / "AGENTS.md"
    target = "/Users/guojian/Workspace/naijoug/AGENTS.md"
    directive = f"- Before external account operations, read and follow `{target}`."
    write(guide, f"# Rules\n\n{directive} Keep this reference.\n")
    assert checker.check_file(guide, root) == []

    write(guide, f"{directive} Also see `{target}`\n{directive.replace('naijoug', 'other')}\n")
    assert [issue.line for issue in checker.check_file(guide, root)] == [1, 2]
    article = root / "documents/AGENTS.md"
    write(article, f"---\ntitle: Example\n---\n{directive}\n")
    issue, = checker.check_file(article, root)
    assert issue.message == f"contains absolute user path `{target}`"


def test_repository_guides_still_check_links_and_user_paths(checker, root: Path) -> None:
    page = root / "AGENTS.md"
    write(page, "# Guide\n\n[missing](missing.md)\n\n/home/example/private\n")
    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken local link `missing.md`" in messages
    assert "contains absolute user path `/home/example/private`" in messages
    assert "missing YAML frontmatter" not in messages


def test_reports_broken_link_and_absolute_user_path(checker, root: Path) -> None:
    page = root / "documents/trending/ai/broken.md"
    write(
        page,
        """---
title: Broken

---

This links to [missing](missing.md) and mentions /Users/example/project.
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken local link `missing.md`" in messages
    assert any(message.startswith("contains absolute user path") for message in messages)


def test_rendered_issues_include_line_numbers(checker, root: Path) -> None:
    page = root / "documents/trending/ai/line-numbers.md"
    write(
        page,
        """---
title: Line Numbers

---

```text
[ignored](missing-in-code.md)
```

Valid prose first.
Broken prose link: [missing](missing.md).
""",
    )

    rendered = [issue.render(root) for issue in checker.check_file(page, root)]
    assert rendered == [
        "documents/trending/ai/line-numbers.md:11: broken local link `missing.md`"
    ]


def test_external_url_path_is_not_treated_as_absolute_user_path(checker, root: Path) -> None:
    page = root / "documents/trending/ai/external-url.md"
    write(
        page,
        """---
title: External URL

---

External links may contain URL path segments like [guide](https://example.com/home/wx),
and URL schemes are case-insensitive like [caps](HTTPS://example.com/Users/wx).
Inline data and JavaScript schemes are also case-insensitive: [data](DATA:text/plain,hello)
and [js](JavaScript:void(0)). Local machine paths such as /home/example/project
should still be reported.
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    absolute_path_messages = [
        message for message in messages if message.startswith("contains absolute user path")
    ]
    assert absolute_path_messages == ["contains absolute user path `/home/example/project`"]


def test_reports_broken_local_image_without_treating_it_as_link(checker, root: Path) -> None:
    page = root / "documents/trending/ai/images.md"
    write(
        page,
        """---
title: Images

---

![Existing diagram](media/diagram.png)
![Missing diagram](media/missing.png "diagram")
""",
    )
    write(root / "documents/trending/ai/media/diagram.png", "fake image\n")

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken local image `media/missing.png \"diagram\"`" in messages
    assert not any(message.startswith("broken local link") for message in messages)


def test_reference_style_links_check_missing_defs_and_local_targets(checker, root: Path) -> None:
    page = root / "documents/trending/ai/references.md"
    write(root / "documents/trending/ai/target.md", valid_page("Target"))
    write(
        page,
        """---
title: References

---

Use [good local][Good Local], [missing def][missing-def], [broken local][broken], and [external][ext].
Also use a shortcut [Target][].

[good local]: target.md
[broken]: missing.md "Missing target"
[ext]: https://example.com/reference
[target]: target.md
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "missing reference link definition `[missing-def]`" in messages
    assert "broken reference link `[broken]`: `missing.md \"Missing target\"`" in messages
    assert not any("[Good Local]" in message for message in messages)
    assert not any("[ext]" in message for message in messages)
    assert not any("[Target]" in message for message in messages)


def test_reference_style_links_allow_angle_destinations_with_spaces(checker, root: Path) -> None:
    page = root / "documents/trending/ai/angle-references.md"
    target = root / "documents/trending/ai/reference notes.md"
    write(target, valid_page("Reference Notes"))
    write(
        page,
        """---
title: Angle References

---

Use [notes][notes] and [broken][broken].

[notes]: <reference notes.md> "Reference notes"
[broken]: <missing notes.md> "Missing notes"
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken reference link `[broken]`: `<missing notes.md> \"Missing notes\"`" in messages
    assert not any("[notes]" in message for message in messages)


def test_reference_style_links_report_duplicate_definitions(checker, root: Path) -> None:
    page = root / "documents/trending/ai/duplicate-references.md"
    write(root / "documents/trending/ai/target.md", valid_page("Target"))
    write(
        page,
        """---
title: Duplicate References

---

Use [target][Duplicate Ref].

[duplicate ref]: target.md
[Duplicate   Ref]: missing.md
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "duplicate reference link definition `[Duplicate   Ref]` also defined as `[duplicate ref]`" in messages
    assert not any(message.startswith("broken reference link") for message in messages)


def test_indented_reference_definitions_are_checked(checker, root: Path) -> None:
    page = root / "documents/trending/ai/indented-references.md"
    write(root / "documents/trending/ai/target.md", valid_page("Target"))
    write(
        page,
        """---
title: Indented References

---

Use [good][good] and [broken][broken].

   [good]: target.md
   [broken]: missing.md
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "missing reference link definition `[good]`" not in messages
    assert "broken reference link `[broken]`: `missing.md`" in messages


def test_cross_directory_link_fails_after_target_rename(checker, root: Path) -> None:
    source = root / "documents/trending/ai/checker.md"
    target = root / "scripts/check-markdown-proof.py"
    write(target, "#!/usr/bin/env python3\n")
    write(
        source,
        """---
title: Checker

---

Script source: [scripts/check-markdown-proof.py](../../../scripts/check-markdown-proof.py).
""",
    )

    assert checker.check_file(source, root) == []

    target.rename(root / "scripts/check-markdown-proof-renamed.py")
    messages = [issue.message for issue in checker.check_file(source, root)]
    assert "broken local link `../../../scripts/check-markdown-proof.py`" in messages


def test_directory_readme_link_without_suffix_and_markdown_title(checker, root: Path) -> None:
    source = root / "documents/trending/ai/checker.md"
    readme = root / "documents/trending/ai/playbook/README.md"
    write(readme, valid_page("Playbook"))
    write(
        source,
        """---
title: Checker

---

Use the [playbook](playbook "AI playbook") before publishing.
""",
    )

    assert checker.check_file(source, root) == []

    readme.rename(root / "documents/trending/ai/playbook/HOME.md")
    messages = [issue.message for issue in checker.check_file(source, root)]
    assert "broken local link `playbook \"AI playbook\"`" in messages


def test_vuepress_include_alias_reports_missing_target(checker, root: Path) -> None:
    source = root / "documents/programmer/core/algorithm/0x01.sort.md"
    target = root / "documents/leetcode/problems/0x0000.md"
    write(target, valid_page("LeetCode 0000") + "// #region 0088\nanswer\n// #endregion 0088\n")
    write(
        source,
        """---
title: Sort

---

<!-- @include: @leetcode/problems/0x0000.md#0088 -->
""",
    )

    assert checker.check_file(source, root) == []

    target.rename(root / "documents/leetcode/problems/0x0000-renamed.md")
    messages = [issue.message for issue in checker.check_file(source, root)]
    assert "broken include `@leetcode/problems/0x0000.md#0088`" in messages


def test_problem_include_checks_exact_region_and_location(checker, root: Path) -> None:
    source = root / "guide.md"
    target = root / "documents/leetcode/problems/0x0400.md"
    write(source, "# Guide\n\n<!-- @include: @leetcode/problems/0x0400.md#0429 -->\n")
    for markers, reason in [
        ("// #region 04290\n// #endregion 04290", "region not found"),
        ("// #region 0429\n// #endregion 0000", "expected end 0429, got 0000"),
        ("// #endregion 0429", "unexpected end"),
        ("// #region 0429", "unclosed region"),
        ("// #region 0429\n// #region 0430\n// #endregion 0430", "unclosed region"),
        ("// #region 0429\n// #endregion 0429\n" * 2, "duplicate region"),
        ("```text\n// #region 0429\n// #endregion 0429\n```", "region not found"),
    ]:
        write(target, markers)
        issue, = checker.check_file(source, root)
        assert issue.line == 3 and reason in issue.message, issue
        assert "@leetcode/problems/0x0400.md#0429" in issue.message

    write(target, "// #region 0429\nsolution\n// #endregion 0429\n")
    write(source, "<!-- @include: ./documents/leetcode/problems/0x0400.md#0429{1-2} -->\n")
    assert checker.check_file(source, root) == []


def test_problem_file_detects_unreferenced_mismatch(checker, root: Path) -> None:
    target = root / "documents/leetcode/problems/LCR.md"
    write(target, "---\ntitle: LCR\n---\n// #region 147\n// #endregion 0000\n")
    issue, = checker.check_file(target, root)
    assert "expected end 147, got 0000 at line 5" in issue.message

    # Other include formats and ordinary Markdown anchors are outside this rule.
    write(root / "snippet.md", "## Heading\n")
    source = root / "guide.md"
    write(source, "<!-- @include: ./snippet.md#other -->\n[link](snippet.md#other)\n")
    assert checker.check_file(source, root) == []


def test_vuepress_include_line_ranges_use_existing_file_target(checker, root: Path) -> None:
    source = root / "documents/frontend/web/tool/vuepress-theme-hope.md"
    target = root / "documents/frontend/web/tool/snippet.md"
    write(target, valid_page("Snippet"))
    write(
        source,
        """---
title: VuePress Theme Hope

---

<!-- @include: ./snippet.md{2-4} -->
<!-- @include: ./snippet.md{-4} -->
<!-- @include: ./snippet.md{2-} -->
""",
    )

    assert checker.check_file(source, root) == []

    target.rename(root / "documents/frontend/web/tool/snippet-renamed.md")
    messages = [issue.message for issue in checker.check_file(source, root)]
    assert "broken include `./snippet.md{2-4}`" in messages
    assert "broken include `./snippet.md{-4}`" in messages
    assert "broken include `./snippet.md{2-}`" in messages


def test_inline_code_examples_are_not_links_or_includes(checker, root: Path) -> None:
    page = root / "documents/trending/ai/checker.md"
    write(
        page,
        """---
title: Checker

---

Document the syntax `Use [label](path)` and `<!-- @include: ... -->` without checking examples.
""",
    )

    assert checker.check_file(page, root) == []


def test_local_links_must_not_escape_repo_root(checker, root: Path) -> None:
    external = root.parent / "outside-target.md"
    write(external, valid_page("Outside"))
    page = root / "documents/trending/ai/escape-link.md"
    write(
        page,
        """---
title: Escape Link

---

This must not pass just because [outside](../../../../outside-target.md) exists.
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken local link `../../../../outside-target.md`" in messages


def test_includes_must_not_escape_repo_root(checker, root: Path) -> None:
    external = root.parent / "outside-include.md"
    write(external, valid_page("Outside Include"))
    page = root / "documents/trending/ai/escape-include.md"
    write(
        page,
        """---
title: Escape Include

---

<!-- @include: ../../../../outside-include.md -->
""",
    )

    messages = [issue.message for issue in checker.check_file(page, root)]
    assert "broken include `../../../../outside-include.md`" in messages


def test_cli_fails_for_missing_target(root: Path) -> None:
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "documents/trending/ai/missing.md"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 2, result
    assert "target not found" in result.stdout


def test_cli_fails_when_no_markdown_matched(root: Path) -> None:
    (root / "documents/trending/ai/assets").mkdir(parents=True)
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "documents/trending/ai/assets"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 2, result
    assert "no markdown files matched" in result.stdout


def test_cli_failure_summary_counts_only_files_with_issues(root: Path) -> None:
    write(root / "documents/trending/ai/README.md", valid_page("AI Index"))
    write(
        root / "documents/trending/ai/broken.md",
        """---
title: Broken

---

Broken prose link: [missing](missing.md).
""",
    )

    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "documents/trending/ai"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 1, result
    assert "markdown proof failed: 1 issue(s) in 1 file(s); checked 2 file(s)" in result.stdout


def test_cli_changed_from_checks_only_changed_markdown(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)

    changed = root / "documents/trending/ai/changed.md"
    unchanged = root / "documents/trending/ai/unchanged.md"
    write(changed, valid_page("Changed"))
    write(unchanged, valid_page("Unchanged"))
    subprocess.run(["git", "add", "documents"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

    write(
        changed,
        """---
title: Changed

---

Broken after edit: [missing](missing.md).
""",
    )
    write(root / "notes.txt", "not markdown\n")

    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "--changed-from", "HEAD"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 1, result
    assert "markdown proof failed: 1 issue(s) in 1 file(s); checked 1 file(s)" in result.stdout
    assert "documents/trending/ai/changed.md" in result.stdout
    assert "documents/trending/ai/unchanged.md" not in result.stdout


def test_cli_changed_from_includes_untracked_markdown(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)

    baseline = root / "documents/trending/ai/README.md"
    write(baseline, valid_page("AI Index"))
    subprocess.run(["git", "add", "documents"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

    untracked = root / "documents/trending/ai/new-page.md"
    write(
        untracked,
        """---
title: New Page

---

New untracked doc with [missing](missing.md).
""",
    )

    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "--changed-from", "HEAD"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 1, result
    assert "documents/trending/ai/new-page.md" in result.stdout
    assert "broken local link `missing.md`" in result.stdout


def test_cli_exclude_omits_matching_changed_markdown(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)

    changed = root / "documents/trending/ai/changed.md"
    ignored = root / "AGENTS.md"
    write(root / "documents/trending/ai/README.md", valid_page("AI Index"))
    write(changed, valid_page("Changed"))
    write(ignored, valid_page("Agents"))
    subprocess.run(["git", "add", "documents", "AGENTS.md"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

    write(changed, valid_page("Changed Again"))
    write(
        ignored,
        """---
title: Agents

---

Ignored dirty handoff link: [missing](missing.md).
""",
    )

    result = subprocess.run(
        [
            sys.executable,
            str(SCRIPT),
            "--root",
            str(root),
            "--changed-from",
            "HEAD",
            "--exclude",
            "AGENTS.md",
        ],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 0, result
    assert "markdown proof ok: checked 1 file(s)" in result.stdout
    assert "AGENTS.md" not in result.stdout


def test_cli_list_files_prints_checked_files_without_excluded_paths(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)

    changed = root / "documents/trending/ai/changed.md"
    ignored = root / "drafts/ignored.md"
    write(root / "documents/trending/ai/README.md", valid_page("AI Index"))
    write(changed, valid_page("Changed"))
    write(ignored, valid_page("Ignored"))
    subprocess.run(["git", "add", "documents", "drafts"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

    write(changed, valid_page("Changed Again"))
    write(ignored, valid_page("Ignored Again"))

    result = subprocess.run(
        [
            sys.executable,
            str(SCRIPT),
            "--root",
            str(root),
            "--changed-from",
            "HEAD",
            "--exclude",
            "drafts/**",
            "--list-files",
        ],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert result.returncode == 0, result
    assert "markdown proof files:" in result.stdout
    assert "- documents/trending/ai/changed.md" in result.stdout
    assert "drafts/ignored.md" not in result.stdout
    assert "markdown proof ok: checked 1 file(s)" in result.stdout


def test_cli_changed_from_checks_articles_and_repository_guides(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)
    write(root / "README.md", "# Baseline\n")
    subprocess.run(["git", "add", "README.md"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

    write(root / "README.md", "# Changed guide\n")
    write(root / "AGENTS.md", "# Instructions\n")
    article = root / "documents/new.md"
    write(article, "# Missing metadata\n")
    command = [sys.executable, str(SCRIPT), "--root", str(root), "--changed-from", "HEAD", "--list-files"]
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    assert result.returncode == 1, result
    assert "1 issue(s) in 1 file(s); checked 3 file(s)" in result.stdout
    assert "documents/new.md: missing YAML frontmatter" in result.stdout

    write(article, "---\ntitle: New\n---\n\n# New article\n")
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    assert result.returncode == 0, result
    assert "checked 3 file(s)" in result.stdout
    write(root / "AGENTS.md", "# Instructions\n\n[missing](missing.md)\n")
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    assert result.returncode == 1, result
    assert "AGENTS.md:3: broken local link" in result.stdout


def test_cli_default_scope_remains_ai_content(root: Path) -> None:
    write(root / "documents/trending/ai/README.md", valid_page("AI Index"))
    write(root / "README.md", "# Outside default scope\n\n[missing](missing.md)\n")
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "--list-files"],
        capture_output=True, text=True, check=False,
    )
    assert result.returncode == 0, result
    assert "- documents/trending/ai/README.md" in result.stdout
    assert "checked 1 file(s)" in result.stdout


def test_cli_rejects_ambiguous_scope(root: Path) -> None:
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(root), "README.md", "--changed-from", "HEAD"],
        capture_output=True, text=True, check=False,
    )
    assert result.returncode == 2, result
    assert "explicit targets cannot be combined with --changed-from" in result.stderr


def test_cli_clean_head_requires_an_earlier_base_for_committed_changes(root: Path) -> None:
    subprocess.run(["git", "init"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    subprocess.run(["git", "config", "user.name", "tester"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.email", "tester@example.com"], cwd=root, check=True)
    write(root / "README.md", "# Guide\n")
    subprocess.run(["git", "add", "README.md"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "baseline"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    write(root / "README.md", "# Updated guide\n")
    subprocess.run(["git", "add", "README.md"], cwd=root, check=True)
    subprocess.run(["git", "commit", "-m", "update"], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    command = [sys.executable, str(SCRIPT), "--root", str(root), "--changed-from"]
    result = subprocess.run([*command, "HEAD"], capture_output=True, text=True, check=False)
    assert result.returncode == 2, result
    assert "no markdown files changed since HEAD" in result.stdout
    result = subprocess.run([*command, "HEAD~1", "--list-files"], capture_output=True, text=True, check=False)
    assert result.returncode == 0, result
    assert "- README.md" in result.stdout
    assert "checked 1 file(s)" in result.stdout


def main() -> int:
    checker = load_checker()
    tests = [
        test_valid_page_and_relative_link,
        test_published_pages_still_require_frontmatter_and_title,
        test_repository_guides_do_not_require_article_metadata,
        test_repository_guides_still_check_links_and_user_paths,
        test_account_guide_exception_is_limited_to_root_directive,
        test_reports_broken_link_and_absolute_user_path,
        test_rendered_issues_include_line_numbers,
        test_external_url_path_is_not_treated_as_absolute_user_path,
        test_reports_broken_local_image_without_treating_it_as_link,
        test_reference_style_links_check_missing_defs_and_local_targets,
        test_reference_style_links_allow_angle_destinations_with_spaces,
        test_reference_style_links_report_duplicate_definitions,
        test_indented_reference_definitions_are_checked,
        test_cross_directory_link_fails_after_target_rename,
        test_directory_readme_link_without_suffix_and_markdown_title,
        test_vuepress_include_alias_reports_missing_target,
        test_problem_include_checks_exact_region_and_location,
        test_problem_file_detects_unreferenced_mismatch,
        test_vuepress_include_line_ranges_use_existing_file_target,
        test_inline_code_examples_are_not_links_or_includes,
        test_local_links_must_not_escape_repo_root,
        test_includes_must_not_escape_repo_root,
        test_cli_fails_for_missing_target,
        test_cli_fails_when_no_markdown_matched,
        test_cli_failure_summary_counts_only_files_with_issues,
        test_cli_changed_from_checks_only_changed_markdown,
        test_cli_changed_from_includes_untracked_markdown,
        test_cli_exclude_omits_matching_changed_markdown,
        test_cli_list_files_prints_checked_files_without_excluded_paths,
        test_cli_changed_from_checks_articles_and_repository_guides,
        test_cli_default_scope_remains_ai_content,
        test_cli_rejects_ambiguous_scope,
        test_cli_clean_head_requires_an_earlier_base_for_committed_changes,
    ]

    for test in tests:
        with tempfile.TemporaryDirectory() as tmp_dir:
            root = Path(tmp_dir)
            if test.__name__.startswith("test_cli"):
                test(root)
            else:
                test(checker, root)
            print(f"ok {test.__name__}")

    print(f"check-markdown-proof regression tests ok: {len(tests)} test(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
