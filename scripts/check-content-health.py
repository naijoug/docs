#!/usr/bin/env python3
"""Report Markdown debt and reject additions to the reviewed inventory."""
from __future__ import annotations

import argparse
import json
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
import re

from doc_blocks import blocks


BASELINE = Path(__file__).with_name("content-health-baseline.txt")
HEADING = re.compile(r"^ {0,3}(#{1,6})\s+(.+?)\s*$")
REGION = re.compile(r"//\s*#region\s+([\w-]+)")
PROBLEM_LINK = re.compile(r"^- \[[🟢🟠🔴] (\d+) - .+\]\(https://leetcode\.(?:cn|com)/problems/[^)]+\)")
PLACEHOLDER = re.compile(r"本页用于(?:整理|归档).*?后续可|^(?:TODO|TBD|待补充|待完善)[。.!！…]*$", re.I)


@dataclass(frozen=True)
class Finding:
    path: str
    line: int
    rule: str
    scope: str

    @property
    def key(self):
        # Moving a paragraph shouldn't create a new exception. Identical
        # findings in the same section are counted separately.
        return f"{self.path}\t{self.rule}\t{self.scope}"


def findings(path: str, text: str):
    lines = text.splitlines()
    code = {start: (end, lang, body) for start, end, lang, body in blocks(lines)}
    bank = Path(path).parent == Path("leetcode/problems")
    section, level, heading_line = "(top)", 0, 0
    intro = bool(lines and lines[0] == "---")
    body, article = False, False
    region = None
    comment = False
    tab = ""
    skip = 0
    in_answer = has_code = explanation = has_problem = checked = False
    for i, raw in enumerate(lines, 1):
        if i <= skip:
            continue
        line = raw.strip()
        if intro:
            if i > 1 and line == "---":
                intro = False
            continue
        if i in code:
            skip, lang, value = code[i]
            if not value.strip():
                yield Finding(path, i, "empty-code", f"{section} / {tab or lang or 'text'}")
            elif region and in_answer and lang not in ("text", "plain", "plaintext"):
                if any(l.strip() and not l.lstrip().startswith(("//", "#"))
                       for l in value.splitlines()):
                    has_code = True
            if region and tab and tab.split()[0] in ("java", "swift", "dart", "python"):
                if lang != tab.split()[0]:
                    yield Finding(path, i, "tab-language", region)
            article = body = True
            tab = ""
            continue
        if comment:
            comment = "-->" not in line
            continue
        if line.startswith("<!--") and "-->" not in line:
            comment = True
            continue
        if not line or line in ("---", "------", "***") or (
            line.startswith("<!--") and "@include:" not in line
        ):
            continue
        if bank and (marker := REGION.fullmatch(line)):
            region, region_line = marker[1], i
            if not section.split() or section.split()[0] != region:
                yield Finding(path, i, "problem-heading", region)
            checked = "✅" in section
            in_answer = has_code = explanation = has_problem = False
            continue
        if bank and region and re.fullmatch(r"//\s*#endregion\s+[\w-]+", line):
            if not has_problem:
                yield Finding(path, region_line, "problem-link", region)
            if not has_code and not explanation:
                yield Finding(path, region_line, "missing-answer", region)
            if checked and not has_code:
                yield Finding(path, region_line, "checked-no-code", region)
            if checked and not explanation:
                yield Finding(path, region_line, "checked-no-explanation", region)
            if has_code and not checked:
                yield Finding(path, region_line, "review-unmarked-code", region)
            region = None
            continue
        if line.startswith("@tab "):
            tab = line[5:].strip()
            continue
        if line.startswith(":::"):
            if region and line.startswith("::: details"):
                in_answer = True
            continue
        if region:
            if not in_answer and (link := PROBLEM_LINK.match(line)):
                has_problem = link[1].zfill(len(region)) == region
            if in_answer and re.search(r"\w", line) and not (
                PLACEHOLDER.search(line) or re.fullmatch(r"【思路\d*】", line)
            ):
                explanation = True
            continue
        if match := HEADING.match(raw):
            depth = len(match[1])
            if not bank and level and not body and depth <= level:
                yield Finding(path, heading_line, "empty-heading", section)
            section, level, heading_line = match[2], depth, i
            body = False
            tab = ""
            continue
        if PLACEHOLDER.search(line):
            yield Finding(path, i, "placeholder", section)
        article = body = True

    if not bank and not article and Path(path).name != "README.md":
        yield Finding(path, 1, "empty-page", "(page)")
    elif not bank and level and not body:
        yield Finding(path, heading_line, "empty-heading", section)


def scan(root):
    for p in sorted(root.rglob("*.md")):
        if ".vuepress" not in p.parts:
            try:
                yield from findings(p.relative_to(root).as_posix(), p.read_text(encoding="utf-8"))
            except ValueError as exc:
                raise ValueError(f"{p}: {exc}") from exc


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--json", action="store_true", help="emit the current inventory as JSON")
    cli.add_argument("--list", action="store_true", help="show existing findings too")
    cli.add_argument("--strict", action="store_true", help="ignore baseline and report all debt")
    cli.add_argument("--prune", action="store_true", help="remove resolved exceptions only")
    args = cli.parse_args()
    if not Path("documents/guide.md").is_file():
        cli.error("Run from the repository root")
    try:
        rows = list(scan(Path("documents")))
    except ValueError as exc:
        cli.error(str(exc))
    if args.json:
        print(json.dumps([vars(row) for row in rows], ensure_ascii=False))
        return 0
    existing = Counter(BASELINE.read_text(encoding="utf-8").splitlines())
    current = Counter(r.key for r in rows)
    if args.prune:
        kept = sorted((existing & current).elements())
        BASELINE.write_text("".join(k + "\n" for k in kept), encoding="utf-8")
    allowed = Counter() if args.strict else existing.copy()
    new = 0
    for r in rows:
        known = allowed[r.key] > 0
        if known:
            allowed[r.key] -= 1
        else:
            new += 1
        if not known or args.list:
            print(f"documents/{r.path}:{r.line}: {'known' if known else 'NEW'} {r.rule} {r.scope}")
    for rule, count in sorted(Counter(r.rule for r in rows).items()):
        print(f"{rule}: {count}")
    resolved = sum((existing - current).values())
    print(f"Content health: {len(rows)} findings, {new} unaccepted, {resolved} resolved")
    if resolved and not args.prune:
        print("Run with --prune to retire resolved baseline entries.")
    return int(bool(new))


if __name__ == "__main__":
    raise SystemExit(main())
