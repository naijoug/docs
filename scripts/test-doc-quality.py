#!/usr/bin/env python3
"""Disposable fixtures for the source inventory, example runner and built site."""
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


health = load("check-content-health")
links = load("check-built-links")
examples = load("check-examples")


class Fixture(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)

    def write(self, name, text):
        p = self.root / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        return p


class RenderedLinks(Fixture):
    def test_relative_absolute_unicode_and_external(self):
        self.write("index.html", '<a href="/docs/教程/?v=1#%E6%A0%87%E9%A2%98">ok</a>')
        self.write("教程/index.html", """
            <h2 id="标题"></h2><a href="#标题"></a>
            <a href="../a.html#x%20y"></a><a href="/docs/"></a>
            <a href="https://example.org/missing"></a><a href="//example.org/"></a>
            <a href="mailto:me@example.org"></a><a href="https://naijoug.github.io/blog/"></a>
        """)
        self.write("a.html", '<a name="x y"></a><a href="?q=2"></a>')
        count, _, errors = links.check(self.root)
        self.assertEqual(count, 3)
        self.assertFalse(errors)

    def test_missing_empty_and_wrong_base(self):
        self.write("index.html", """
            <a href="x.html"></a><a href=""></a><a href="  "></a><a href="/oops"></a>
            <a href="/docs/page.html#lost"></a><a href="/docs/empty/"></a>
            <a href="https://naijoug.github.io/docs/missing.html"></a>
            <script>const example = '<a href="ignored.html">'</script>
        """)
        self.write("page.html", '<a href="x.html"></a>')
        self.write("empty/file.txt", "")
        _, _, errors = links.check(self.root)
        self.assertEqual(len(errors), 6)
        self.assertEqual(errors["missing file: x.html"], {"index.html", "page.html"})
        self.assertIn("missing anchor: page.html#lost", errors)
        self.assertIn("missing file: empty/index.html", errors)

    def test_publish_link_summary(self):
        self.write("index.html", '<a href="/docs/#ok">go</a><h1 id="ok">title</h1>')
        subprocess.run([sys.executable, "-B", links.__file__, "--report", str(self.root)],
                       check=True, capture_output=True)
        self.assertEqual(json.loads((self.root / "link-health.json").read_text()),
                         {"pages": 1, "targets": 1, "errors": 0})

    def test_missing_build_is_not_success(self):
        self.assertTrue(links.check(self.root)[2])

    def test_favicon_uses_the_site_base(self):
        self.write("favicon.ico", "")
        self.write("index.html", '<link rel="icon" href="/favicon.ico">')
        self.assertTrue(links.check(self.root)[2])
        self.write("index.html", '<link rel="icon" href="/docs/favicon.ico">')
        self.assertFalse(links.check(self.root)[2])

    def test_custom_base_and_sibling_subsite_prefixes(self):
        self.write("favicon.ico", "")
        self.write(
            "index.html",
            '<link rel="icon" href="/docs/vuepress/favicon.ico">'
            '<a href="/docs/vuepress/guide.html">self</a>'
            '<a href="/docs/guide/">astro</a>'
            '<a href="/docs/vitepress/guide.html">vp</a>',
        )
        self.write("guide.html", '<a href="/docs/vuepress/">home</a>')
        # Without allow_prefixes, cross-renderer links to /docs/ fail.
        self.assertTrue(links.check(self.root, base="/docs/vuepress/")[2])
        # With allow_prefixes, sibling subsite links pass while local links are still checked.
        count, targets, errors = links.check(
            self.root,
            base="/docs/vuepress/",
            allow_prefixes=("/docs/",),
        )
        self.assertEqual(count, 2)
        self.assertEqual(targets, 3)
        self.assertFalse(errors)

    def test_root_site_skips_mounted_sibling_prefixes(self):
        self.write("index.html", '<a href="/docs/guide/">g</a><a href="/docs/vuepress/guide.html">vp</a>')
        self.write("guide/index.html", '<a href="/docs/">home</a>')
        count, targets, errors = links.check(
            self.root,
            base="/docs/",
            allow_prefixes=("/docs/vuepress/", "/docs/vitepress/"),
        )
        self.assertEqual(count, 2)
        self.assertEqual(targets, 2)
        self.assertFalse(errors)


class Health(Fixture):
    def rules(self, src, path="note.md"):
        return [r.rule for r in health.findings(path, src)]

    def problem(self, answer, checked=True):
        text = ("## 0001" + (" ✅" if checked else "") +
                "\n// #region 0001\n- [🟢 1 - 题](https://leetcode.cn/problems/a)\n"
                "::: details 💡\n" + answer + "\n:::\n// #endregion 0001")
        return self.rules(text, "leetcode/problems/0x0000.md")

    def test_sections_and_fences(self):
        self.assertEqual(self.rules("## 目录\n### 正文\n<!-- @include: a.md -->"), [])
        self.assertEqual(self.rules("## A\n<!-- more -->\n## B\n内容\n## C"), ["empty-heading"] * 2)
        self.assertEqual(self.rules("## A\n````md\n```js\n\n```\n## example\n````"), [])
        self.assertEqual(self.rules("~~~swift\n   \n~~~"), ["empty-code"])
        with self.assertRaisesRegex(ValueError, "line 1"):
            self.rules("```python\npass")

    def test_placeholders(self):
        self.assertEqual(self.rules("---\ntitle: 页\n---\n<!-- more -->"), ["empty-page"])
        self.assertEqual(self.rules("本页用于整理某主题，后续可补充。"), ["placeholder"])
        self.assertEqual(self.rules("## A\nTODO"), ["placeholder"])

    def test_problem_status_and_code(self):
        code = "@tab java\n```java\nclass Solution {}\n```"
        self.assertEqual(self.problem("说明\n" + code), [])
        self.assertEqual(self.problem(code, False), ["review-unmarked-code"])
        self.assertEqual(self.problem("【思路】\n" + code), ["checked-no-explanation"])
        self.assertIn("checked-no-code", self.problem("说明\n```java\n// TODO\n```"))
        self.assertIn("tab-language", self.problem(code.replace("@tab java", "@tab swift")))
        self.assertEqual(self.problem("", False), ["missing-answer"])

    def test_number_and_heading_must_match_region(self):
        src = "## 0002\n// #region 0001\n- [🟢 3 - X](https://leetcode.cn/problems/x)\n// #endregion 0001"
        rules = self.rules(src, "leetcode/problems/0x0000.md")
        self.assertIn("problem-heading", rules)
        self.assertIn("problem-link", rules)

    def test_baseline_is_scoped_and_prune_cannot_accept_new_issues(self):
        for f in ("check-content-health.py", "doc_blocks.py"):
            shutil.copy(Path(__file__).with_name(f), self.root)
        def run(*args):
            return subprocess.run([sys.executable, "-B", "check-content-health.py", *args],
                                  cwd=self.root, text=True, capture_output=True)
        source = "## A\n```js\n\n```\n"
        self.write("documents/guide.md", source)
        key = next(health.findings("guide.md", source)).key
        base = self.write("content-health-baseline.txt", key + "\n")
        self.assertEqual(run().returncode, 0)
        report = json.loads(run("--json").stdout)
        self.assertEqual(report, [dict(rule="empty-code", scope="A / js", path="guide.md", line=2)])
        self.assertNotEqual(run("--strict").returncode, 0)
        self.write("documents/guide.md", source + source)
        self.assertNotEqual(run().returncode, 0)
        self.write("documents/guide.md", source.replace("## A", "## B"))
        result = run("--prune")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("guide.md:2", result.stdout)
        self.assertEqual(base.read_text(), "")


class Examples(Fixture):
    def test_no_silent_empty_selection(self):
        for text in ("", "```python\n\n```", "```java\npass\n```"):
            with self.assertRaises(ValueError):
                examples.examples(text, "python", 1, "fixture")

    def test_assertions_are_live(self):
        with self.assertRaises(subprocess.CalledProcessError):
            examples.run([sys.executable, "-I", "-c", "import sys; sys.exit(int(__debug__))"], self.root)


if __name__ == "__main__":
    unittest.main()
