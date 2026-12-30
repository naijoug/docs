#!/usr/bin/env python3
"""Verify local anchors and links against a built static documentation site."""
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


def normalize_base(base: str) -> str:
    if not base.startswith("/"):
        base = "/" + base
    if not base.endswith("/"):
        base += "/"
    return base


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
            self.links.add((attrs["href"] or "").strip())


def target(page: str, href: str, base: str = BASE, allow_prefixes: tuple[str, ...] = ()):
    """Return the dist-relative filename and decoded anchor, or skip an external/allowed URL."""
    if not href:
        raise ValueError("empty href")
    norm_base = normalize_base(base)
    current = norm_base + quote(page)
    url = urlsplit(urljoin(SITE + current, href))
    if url.scheme not in ("http", "https") or url.hostname != urlsplit(SITE).hostname:
        return None
    path = unquote(url.path)
    if not path.startswith(norm_base):
        for prefix in allow_prefixes:
            norm_prefix = normalize_base(prefix)
            if path == norm_prefix.rstrip("/") or path.startswith(norm_prefix):
                return None
        # A fully qualified URL may refer to a different Pages project.
        if urlsplit(href).netloc:
            return None
        raise ValueError(f"outside {norm_base}")
    # Allow skipping mounted child sub-sites (stricter prefixes under norm_base)
    # when checking a root build in isolation, without skipping norm_base itself.
    for prefix in allow_prefixes:
        norm_prefix = normalize_base(prefix)
        if (
            norm_prefix != norm_base
            and norm_prefix.startswith(norm_base)
            and (path == norm_prefix.rstrip("/") or path.startswith(norm_prefix))
        ):
            return None
    rel = path[len(norm_base):]
    if not rel or rel.endswith("/"):
        rel += "index.html"
    return rel, unquote(url.fragment)


def check(
    dist: Path,
    base: str = BASE,
    allow_prefixes: tuple[str, ...] = (),
    exclude_dirs: tuple[str, ...] = (),
):
    norm_base = normalize_base(base)
    excluded = {d.strip("/") for d in exclude_dirs if d.strip("/")}
    files = set()
    for p in dist.rglob("*"):
        if not p.is_file():
            continue
        rel = p.relative_to(dist).as_posix()
        top = rel.split("/", 1)[0]
        if top in excluded:
            continue
        files.add(rel)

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
                link = target(name, href, base=norm_base, allow_prefixes=allow_prefixes)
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
    parser.add_argument("--base", default=BASE, help="site URL base path (default: /docs/)")
    parser.add_argument(
        "--allow-prefix",
        action="append",
        default=[],
        help="URL path prefix to treat as an external sibling sub-site (repeatable)",
    )
    parser.add_argument(
        "--exclude-dir",
        action="append",
        default=[],
        help="top-level directory inside dist to skip scanning (repeatable)",
    )
    parser.add_argument("--report", action="store_true", help="publish summary in dist")
    args = parser.parse_args()
    count, links, errors = check(
        args.dist,
        base=args.base,
        allow_prefixes=tuple(args.allow_prefix),
        exclude_dirs=tuple(args.exclude_dir),
    )
    if args.report and args.dist.is_dir():
        summary = dict(pages=count, targets=links, errors=len(errors))
        (args.dist / "link-health.json").write_text(json.dumps(summary) + "\n", encoding="utf-8")
    for problem, sources in sorted(errors.items()):
        print(f"{problem} ({len(sources)} pages): {', '.join(sorted(sources)[:3])}")
    print(f"Built links ({normalize_base(args.base)}): {count} pages, {links} local targets, {len(errors)} errors")
    return int(bool(errors))


if __name__ == "__main__":
    raise SystemExit(main())
