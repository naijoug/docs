#!/usr/bin/env python3
"""Run explicitly selected local examples in disposable working directories."""
from __future__ import annotations

import argparse
import ast
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

from doc_blocks import blocks

DOCS = Path(__file__).resolve().parents[1] / "documents"
# Only standalone, offline examples. Never execute every fence in a new page.
PYTHON = {
    "programmer/biz/im": 1,
    "programmer/biz/localization": 1,
    "programmer/core/algorithm/0x08.dynamic-programming": 1,
    "programmer/core/data-structure/0x09.graph": 1,
    "programmer/core/data-structure/0x10.heap": 1,
    "programmer/core/data-structure/0x12.union-find-disjoint-set": 1,
    "programmer/core/data-structure/0x13.bloom-filter": 1,
    "programming/topic/thread": 1,
    "programming/lang/python/basic/0x02.object-oriented": 2,
    "programming/lang/python/basic/0x04.io": 1,
    "programming/lang/python/basic/0x05.error": 1,
    "programming/lang/python/advanced/asyncio": 1,
    "backend/service/resumable-upload": 1,
    "backend/service/subscription-entitlements": 1,
    "trending/ai/01-foundation/token-context-budget": 1,
    "trending/ai/01-foundation/embedding-similarity": 1,
    "trending/ai/01-foundation/attention-transformer": 1,
    "trending/ai/01-foundation/training-and-sampling": 1,
    "trending/ai/02-inference/prefill-kv-cache": 1,
    "trending/ai/04-rag-eval/hybrid-retrieval": 1,
    "trending/ai/05-agent/structured-tool-calls": 1,
    "trending/ai/04-rag-eval/answer-evaluation": 1,
    "trending/ai/02-inference/model-routing-cost": 1,
    "trending/ai/04-rag-eval/offline-rag-lab": 1,
}

# Each problem gets its own package so its Solution can be compiled verbatim.
JAVA = {
    20: 's.isValid("([]){}") && !s.isValid("([)]")',
    25: 'chain(s.reverseKGroup(list(1,2,3,4,5),2),2,1,4,3,5)',
    32: 's.longestValidParentheses(")()())")==4 && s.longestValidParentheses("(()")==2',
    40: 's.combinationSum2(new int[]{1,1,2},2).equals(List.of(List.of(1,1),List.of(2)))',
    43: 's.multiply("99","99").equals("9801") && s.multiply("123","0").equals("0")',
    51: 's.solveNQueens(4).size()==2',
    52: 's.totalNQueens(4)==2 && s.totalNQueens(3)==0',
    53: 's.maxSubArray(new int[]{-5,-2,-7})==-2',
    72: 's.minDistance("horse","ros")==3 && s.minDistance("","abc")==3',
    78: 's.subsets(new int[]{1,2}).size()==4',
    88: 'Arrays.equals(a,new int[]{1,2,3,4,5,6})',
    90: 's.subsetsWithDup(new int[]{1,2,2}).size()==6',
    94: 's.inorderTraversal(tree()).equals(List.of(1,2,3))',
    98: 's.isValidBST(tree()) && !s.isValidBST(cross())',
    102: 's.levelOrder(tree()).equals(List.of(List.of(2),List.of(1,3)))',
    105: 's.buildTree(new int[]{2,1,3},new int[]{1,2,3}).right.val==3',
    106: 's.buildTree(new int[]{1,2,3},new int[]{1,3,2}).left.val==1',
    123: 's.maxProfit(new int[]{1,3,2,5})==5',
    125: 's.isPalindrome("A,b:a") && !s.isPalindrome("ab") && s.isPalindrome("...")',
    144: 's.preorderTraversal(tree()).equals(List.of(2,1,3))',
    145: 's.postorderTraversal(tree()).equals(List.of(1,3,2))',
    147: 'chain(s.insertionSortList(list(4,2,1,3)),1,2,3,4)',
    167: 'Arrays.equals(s.twoSum(new int[]{2,7,11,15},9),new int[]{1,2})',
    188: 's.maxProfit(1,new int[]{1,3,2,5})==4 && s.maxProfit(2,new int[]{3,2,6,5,0,3})==7',
    202: 's.isHappy(19) && !s.isHappy(2)',
    214: 's.shortestPalindrome("abac").equals("cabac") && s.shortestPalindrome("").isEmpty()',
    216: 's.combinationSum3(3,7).equals(List.of(List.of(1,2,4)))',
    239: 'Arrays.equals(s.maxSlidingWindow(new int[]{5,5,1},2),new int[]{5,5})',
    264: 's.nthUglyNumber(10)==12',
    279: 's.numSquares(12)==3 && s.numSquares(13)==2',
    309: 's.maxProfit(new int[]{1,2,3,0,2})==3',
    313: 's.nthSuperUglyNumber(12,new int[]{2,7,13,19})==32',
    314: 's.verticalOrder(cross()).get(1).equals(List.of(1,9,4))',
    328: 'chain(s.oddEvenList(list(1,2,3,4,5)),1,3,5,2,4)',
    367: 's.isPerfectSquare(2147395600) && !s.isPerfectSquare(Integer.MAX_VALUE)',
    429: 's.levelOrder(new Node(7)).equals(List.of(List.of(7)))',
    486: '!s.predictTheWinner(new int[]{1,5,2}) && s.predictTheWinner(new int[]{1,1})',
    541: 's.reverseStr("abcdefg",2).equals("bacdfeg")',
    557: 's.reverseWords("abc de f").equals("cba ed f")',
    633: 's.judgeSquareSum(0) && s.judgeSquareSum(5) && !s.judgeSquareSum(3)',
    672: 's.flipLights(3,1)==4 && s.flipLights(1,0)==1',
    698: 's.canPartitionKSubsets(new int[]{4,3,2,3,5,2,1},4)',
    714: 's.maxProfit(new int[]{1,3,2,8,4,9},2)==8',
    889: 's.constructFromPrePost(new int[]{2,1,3},new int[]{1,3,2}).right.val==3',
    987: 's.verticalTraversal(cross()).get(1).equals(List.of(1,4,9))',
    1616: 's.checkPalindromeFormation("ulacfd","jizalu")',
}

FIXTURES = """
class TreeNode { int val; TreeNode left, right; TreeNode(int v) {val=v;} }
class Node { int val; List<Node> children=new ArrayList<>(); Node(int v) {val=v;} }
class ListNode { int val; ListNode next; ListNode(int v) {val=v;} }
class Check {
    static TreeNode tree() {
        TreeNode t = new TreeNode(2);
        t.left = new TreeNode(1); t.right = new TreeNode(3);
        return t;
    }
    static TreeNode cross() {
        TreeNode t = new TreeNode(1);
        t.left = new TreeNode(2); t.right = new TreeNode(3);
        t.left.right = new TreeNode(9); t.right.left = new TreeNode(4);
        return t;
    }
    static ListNode list(int... nums) {
        ListNode dummy = new ListNode(0), tail = dummy;
        for (int n : nums) {tail.next = new ListNode(n); tail = tail.next;}
        return dummy.next;
    }
    static boolean chain(ListNode node, int... values) {
        for (int n : values) {
            if (node == null || node.val != n) return false;
            node = node.next;
        }
        return node == null;
    }
    public static void main(String[] args) {
        Solution s = new Solution();
        SETUP
        if (!(CONDITION)) throw new AssertionError("problem NUMBER");
    }
}
"""


def run(command, work, timeout=10):
    env = {"PATH": os.environ["PATH"], "HOME": str(work), "TMPDIR": str(work)}
    subprocess.run(command, cwd=work, env=env, stdin=subprocess.DEVNULL,
                   stdout=subprocess.DEVNULL, timeout=timeout, check=True)


def examples(text, lang, count, name):
    parts = [(line, src) for line, _, tag, src in blocks(text.splitlines()) if tag == lang]
    if len(parts) != count or any(not src.strip() for _, src in parts):
        raise ValueError(f"{name}: expected {count} nonempty {lang} blocks")
    return parts


def python_examples():
    for name, count in PYTHON.items():
        path = DOCS / (name + ".md")
        for line, code in examples(path.read_text(encoding="utf-8"), "python", count, name):
            try:
                if not any(isinstance(n, ast.Assert) for n in ast.walk(ast.parse(code))):
                    raise ValueError("missing sample assertion")
                with TemporaryDirectory() as tmp:
                    script = Path(tmp) / "example.py"
                    script.write_text(code, encoding="utf-8")
                    run([sys.executable, "-I", "-B", str(script)], tmp)
            except Exception as exc:
                raise RuntimeError(f"{path.relative_to(DOCS)}:{line}: {exc}") from exc
    print(f"Python: {sum(PYTHON.values())} examples passed")


def java_examples():
    with TemporaryDirectory() as tmp:
        files = []
        for number, condition in JAVA.items():
            path = DOCS / f"leetcode/problems/0x{number // 100:02}00.md"
            text = path.read_text(encoding="utf-8")
            region = re.search(rf"^// #region {number:04}\s*$(.*?)^// #endregion {number:04}\s*$",
                               text, re.M | re.S)
            if not region:
                raise ValueError(f"{path.name}: missing problem {number}")
            (_, code), = examples(region[1], "java", 1, f"problem {number}")
            package = f"p{number}"
            folder = Path(tmp) / package
            folder.mkdir()
            setup = "int[] a={1,3,5,0,0,0}; s.merge(a,3,new int[]{2,4,6},3);" if number == 88 else ""
            harness = FIXTURES.replace("SETUP", setup).replace("CONDITION", condition)
            source = f"package {package};\nimport java.util.*;\n{code}\n" + harness.replace("NUMBER", str(number))
            file = folder / "Solution.java"
            file.write_text(source, encoding="utf-8")
            files.append(str(file))
        run(["javac", "--release", "17", "-proc:none", "-encoding", "UTF-8", *files], tmp, 60)
        for number in JAVA:
            run(["java", "-Xmx128m", f"p{number}.Check"], tmp)
    print(f"Java: {len(JAVA)} solutions passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", choices=("python", "java"))
    args = parser.parse_args()
    if args.only != "java":
        python_examples()
    if args.only != "python":
        java_examples()
