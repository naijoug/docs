#!/usr/bin/env python3
"""Verify local anchors and links against the actual VuePress output."""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlsplit

DIST = Path("web/vuepress/.vuepress/dist")
SITE = "https://naijoug.github.io"
BASE = "/docs/"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.anchors = set()
        self.links = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.anchors.add(attrs["id"])
        if tag == "a":
            if attrs.get("name"):
                self.anchors.add(attrs["name"])
            if "href" in attrs:
                self.links.add((attrs["href"] or "").strip())
        elif tag == "link" and "icon" in (attrs.get("rel") or "").split():
            self.links.add((attrs.get("href") or "").strip())


def target(page: str, href: str):
    """Return the dist-relative filename and decoded anchor, or skip an external URL."""
    if not href:
        raise ValueError("empty href")
    current = BASE + quote(page)
    url = urlsplit(urljoin(SITE + current, href))
    if url.scheme not in ("http", "https") or url.hostname != urlsplit(SITE).hostname:
        return None
    path = unquote(url.path)
    if not path.startswith(BASE):
        # A fully qualified URL may refer to a different Pages project.
        if urlsplit(href).netloc:
            return None
        raise ValueError(f"outside {BASE}")
    rel = path[len(BASE):]
    if not rel or rel.endswith("/"):
        rel += "index.html"
    return rel, unquote(url.fragment)


def check(dist: Path):
    files = {p.relative_to(dist).as_posix() for p in dist.rglob("*") if p.is_file()}
    pages = {}
    incoming = defaultdict(set)
    errors = defaultdict(set)
    for name in sorted(files):
        if not name.endswith(".html"):
            continue
        parser = Page()
        parser.feed((dist / name).read_text(encoding="utf-8"))
        parser.close()
        pages[name] = parser.anchors
        for href in parser.links:
            try:
                link = target(name, href)
            except ValueError as exc:
                errors[f"{exc}: {href!r}"].add(name)
                continue
            if link:
                incoming[link].add(name)

    for (name, fragment), sources in incoming.items():
        if name not in files:
            errors[f"missing file: {name}"].update(sources)
        elif fragment and name in pages and fragment not in pages[name]:
            errors[f"missing anchor: {name}#{fragment}"].update(sources)
    if not pages:
        errors["no HTML pages found"].add(str(dist))
    return len(pages), len(incoming), errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dist", nargs="?", type=Path, default=DIST)
    parser.add_argument("--report", action="store_true", help="publish summary in dist")
    args = parser.parse_args()
    count, links, errors = check(args.dist)
    if args.report and args.dist.is_dir():
        summary = dict(pages=count, targets=links, errors=len(errors))
        (args.dist / "link-health.json").write_text(json.dumps(summary) + "\n", encoding="utf-8")
    for problem, sources in sorted(errors.items()):
        print(f"{problem} ({len(sources)} pages): {', '.join(sorted(sources)[:3])}")
    print(f"Built links: {count} pages, {links} local targets, {len(errors)} errors")
    return int(bool(errors))


if __name__ == "__main__":
    raise SystemExit(main())
