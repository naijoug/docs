#!/usr/bin/env python3
"""Assemble Astro (root), VitePress (/vitepress/), and VuePress (/vuepress/) into one static site."""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_link_checker():
    spec = importlib.util.spec_from_file_location(
        "check_built_links", Path(__file__).with_name("check-built-links.py")
    )
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(mod)
    return mod


def dir_stats(path: Path) -> tuple[int, int, int, int]:
    total_bytes = 0
    html_bytes = 0
    js_bytes = 0
    file_count = 0
    for p in path.rglob("*"):
        if not p.is_file():
            continue
        sz = p.stat().st_size
        total_bytes += sz
        file_count += 1
        if p.suffix == ".html":
            html_bytes += sz
        elif p.suffix == ".js":
            js_bytes += sz
    return file_count, total_bytes, html_bytes, js_bytes


def assemble(astro_dist: Path, vitepress_dist: Path, vuepress_dist: Path, out: Path) -> None:
    for label, d in (("Astro", astro_dist), ("VitePress", vitepress_dist), ("VuePress", vuepress_dist)):
        if not d.is_dir():
            raise SystemExit(f"Missing {label} build output directory: {d}")

    if out.exists():
        shutil.rmtree(out)

    shutil.copytree(astro_dist, out)
    shutil.copytree(vitepress_dist, out / "vitepress")
    shutil.copytree(vuepress_dist, out / "vuepress")
    (out / ".nojekyll").write_text("", encoding="utf-8")


def smoke_check(out: Path) -> None:
    # 1. Astro root (/docs/)
    assert (out / "pagefind/pagefind.js").is_file(), "Astro: missing pagefind/pagefind.js"
    assert (out / "knowledge.json").is_file(), "Astro: missing knowledge.json"
    assert (out / "sitemap-index.xml").is_file(), "Astro: missing sitemap-index.xml"
    robots = (out / "robots.txt").read_text(encoding="utf-8")
    assert "Disallow: /docs/vitepress/" in robots and "Disallow: /docs/vuepress/" in robots
    assert "/docs/docs/" not in robots

    astro_home = (out / "index.html").read_text(encoding="utf-8")
    assert "astro-home" in astro_home, "Astro: missing AstroHome on root index.html"
    assert "rs-trigger" not in astro_home and "渲染版本对照" not in astro_home, "Astro: renderer switcher UI should stay hidden"
    assert "/docs/assets/illustrations/cs-fundamentals.svg" in astro_home, "Astro: missing custom home illustration"
    assert (out / "assets/illustrations/cs-fundamentals.svg").is_file()
    assert (out / "assets/bg/hero-dark.svg").is_file()

    astro_hub = (out / "learn/index.html").read_text(encoding="utf-8")
    assert "知识地图" in astro_hub, "Astro: missing LearningCenter SSR"
    assert "rs-trigger" not in astro_hub, "Astro: renderer switcher UI should stay hidden"
    assert 'name="robots" content="noindex' not in astro_hub, "Astro root should not be noindex"

    astro_guide = (out / "guide/index.html").read_text(encoding="utf-8")
    assert "选择面试方向" in astro_guide and 'href="/docs/interview/"' in astro_guide
    assert (out / "learn.html").is_file() and "/docs/learn/" in (out / "learn.html").read_text(encoding="utf-8")
    assert (out / "_media/leetcode/problems/media/Animation_Sieve_of_Eratosth.gif").is_file()

    # 2. VitePress (/docs/vitepress/)
    vp = out / "vitepress"
    assert (vp / "knowledge.json").is_file(), "VitePress: missing knowledge.json"
    vp_search = list((vp / "assets/chunks").glob("@localSearchIndex*.js"))
    assert vp_search, "VitePress: missing local search index chunk"
    assert "二分" in vp_search[0].read_text(encoding="utf-8"), "VitePress: missing Chinese terms in search"
    vp_hub = (vp / "learn.html").read_text(encoding="utf-8")
    assert "知识地图" in vp_hub and "rs-trigger" not in vp_hub
    vp_home = (vp / "index.html").read_text(encoding="utf-8")
    assert "渲染版本对照" not in vp_home and "VitePress 渲染版本" not in vp_home
    assert 'name="robots" content="noindex, nofollow"' in vp_hub
    assert 'rel="canonical" href="https://naijoug.github.io/docs/learn/"' in vp_hub
    vp_guide = (vp / "guide.html").read_text(encoding="utf-8")
    assert "选择面试方向" in vp_guide and 'href="/docs/vitepress/interview/' in vp_guide

    # 3. VuePress (/docs/vuepress/)
    vph = out / "vuepress"
    worker = vph / "slimsearch.worker.js"
    assert worker.is_file() and worker.stat().st_size > 0, "VuePress: missing slimsearch.worker.js"
    wt = worker.read_text(encoding="utf-8")
    for forbidden in ("vuepress/shared", "__SLIMSEARCH_SORT_STRATEGY__"):
        assert forbidden not in wt, f"VuePress: unpatched token {forbidden} in slimsearch.worker.js"
    assert not re.search(r"export\s*\{", wt[-200:]), "VuePress: trailing ESM export{} in slimsearch.worker.js"
    for term in ("二分", "查找", "双指针"):
        assert term in wt, f"VuePress: missing Chinese term {term!r} in slimsearch.worker.js"
    assert (vph / "knowledge.json").is_file(), "VuePress: missing knowledge.json"
    vph_home = (vph / "index.html").read_text(encoding="utf-8")
    assert "theme-hope-assets.vuejs.press" not in vph_home, "VuePress: legacy Theme Hope CDN background still present"
    assert "font-awesome" not in vph_home and "fontawesome" not in vph_home, "VuePress: external FontAwesome CDN still loaded"
    assert "nj-vp-icon" in vph_home, "VuePress: missing custom SVG VPIcon"
    assert "/docs/vuepress/assets/illustrations/cs-fundamentals.svg" in vph_home, "VuePress: missing custom home illustration"

    vph_hub = (vph / "learn.html").read_text(encoding="utf-8")
    assert "知识地图" in vph_hub and "knowledge.json" not in vph_hub and "rs-trigger" not in vph_hub
    assert 'name="robots" content="noindex, nofollow"' in vph_hub
    assert 'rel="canonical" href="https://naijoug.github.io/docs/learn/"' in vph_hub
    vph_guide = (vph / "guide.html").read_text(encoding="utf-8")
    assert "选择面试方向" in vph_guide and 'href="/docs/vuepress/interview/' in vph_guide

    # 4. No double-base regressions across entire assembled output
    bad_double: list[str] = []
    for html_file in out.rglob("*.html"):
        rel = html_file.relative_to(out).as_posix()
        text = html_file.read_text(encoding="utf-8")
        if "/docs/docs/" in text or "/docs/vitepress/docs/" in text or "/docs/vuepress/docs/" in text:
            bad_double.append(rel)
    assert not bad_double, f"Broken double-base links in: {bad_double[:5]}"


def verify_links(out: Path) -> None:
    links = load_link_checker()

    # Check each sub-site individually and publish per-site link-health.json
    subsite_specs = [
        (out, "/docs/", ("/docs/vitepress/", "/docs/vuepress/"), ("vitepress", "vuepress")),
        (out / "vitepress", "/docs/vitepress/", ("/docs/",), ()),
        (out / "vuepress", "/docs/vuepress/", ("/docs/",), ()),
    ]
    for dist_dir, base, allow_prefixes, exclude_dirs in subsite_specs:
        count, targets, errors = links.check(
            dist_dir,
            base=base,
            allow_prefixes=allow_prefixes,
            exclude_dirs=exclude_dirs,
        )
        (dist_dir / "link-health.json").write_text(
            json.dumps({"pages": count, "targets": targets, "errors": len(errors)}) + "\n",
            encoding="utf-8",
        )
        for problem, sources in sorted(errors.items()):
            print(f"[{base}] {problem} ({len(sources)} pages): {', '.join(sorted(sources)[:3])}")
        print(f"Sub-site links ({base}): {count} pages, {targets} local targets, {len(errors)} errors")
        if errors:
            raise SystemExit(1)

    # Full unified check across the ENTIRE assembled site with ZERO allow-prefix exemptions!
    # This validates every cross-renderer link (RendererSwitcher & home renderer pills) against real files.
    total_pages, total_targets, total_errors = links.check(out, base="/docs/")
    for problem, sources in sorted(total_errors.items()):
        print(f"[assembled /docs/] {problem} ({len(sources)} pages): {', '.join(sorted(sources)[:3])}")
    print(
        f"Assembled full-site links (/docs/): {total_pages} pages, {total_targets} targets, {len(total_errors)} errors"
    )
    if total_errors:
        raise SystemExit(1)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--astro-dist", type=Path, default=ROOT / "web/astro/dist")
    parser.add_argument("--vitepress-dist", type=Path, default=ROOT / "web/vitepress/.vitepress/dist")
    parser.add_argument("--vuepress-dist", type=Path, default=ROOT / "web/vuepress/.vuepress/dist")
    parser.add_argument("--out", type=Path, default=ROOT / "web/dist")
    parser.add_argument("--verify", action="store_true", help="run link and smoke checks after assembly")
    args = parser.parse_args()

    assemble(args.astro_dist, args.vitepress_dist, args.vuepress_dist, args.out)

    mb = lambda b: b / (1024 * 1024)
    print("\n=== Renderer Artifact Size Comparison ===")
    for name, src in (
        ("Astro (/docs/)", args.astro_dist),
        ("VitePress (/docs/vitepress/)", args.vitepress_dist),
        ("VuePress (/docs/vuepress/)", args.vuepress_dist),
        ("Assembled Total (web/dist)", args.out),
    ):
        cnt, tot, html_b, js_b = dir_stats(src)
        print(
            f"{name:30s}: {cnt:5d} files | total {mb(tot):6.1f} MB | HTML {mb(html_b):5.1f} MB | JS {mb(js_b):5.1f} MB"
        )

    if args.verify:
        print()
        verify_links(args.out)
        smoke_check(args.out)
        print("All 3 renderers + cross-renderer smoke checks PASSED!")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
