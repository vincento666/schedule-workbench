#!/usr/bin/env python3
"""AST census of the violation-message templates in loop/check-loop.py.

For every `self.add(rel_path, message, ...)` call site, take the string
literals that form the message expression.  When the message is
`"..." % (...)`, keep only the left side.  Join them into one template per
call site and de-duplicate.
"""
import ast
import json
import os
import sys

CHECKER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.environ.get("LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor"),
    "loop/check-loop.py")

src = open(CHECKER, encoding="utf-8").read()
tree = ast.parse(src, filename=CHECKER)


def literal_parts(node):
    """String literals that form the message expression.

    - BinOp with Mod: take the LEFT side only.
    - Constant str: the literal itself.
    - JoinedStr (f-string): the constant parts only.
    - anything else: none (dynamic).
    """
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mod):
        return literal_parts(node.left)
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return [node.value]
    if isinstance(node, ast.JoinedStr):
        out = []
        for v in node.values:
            if isinstance(v, ast.Constant) and isinstance(v.value, str):
                out.append(v.value)
        return out
    return []


calls = []
for node in ast.walk(tree):
    if not isinstance(node, ast.Call):
        continue
    func = node.func
    if not (isinstance(func, ast.Attribute) and func.attr == "add"):
        continue
    # self.add(...) -> Attribute(value=Name('self'), attr='add')
    if not (isinstance(func.value, ast.Name) and func.value.id == "self"):
        continue
    if len(node.args) < 2:
        continue
    msg = node.args[1]
    parts = literal_parts(msg)
    template = "".join(parts)
    calls.append(
        {
            "line": node.lineno,
            "rel_path_arg": ast.dump(node.args[0])[:80],
            "template": template,
            "has_args": len(node.args) > 2 or bool(node.keywords),
            "dynamic": not parts,
        }
    )

# de-duplicate by template, keeping first occurrence
seen = {}
for c in calls:
    if c["template"] in seen:
        seen[c["template"]]["lines"].append(c["line"])
    else:
        c["lines"] = [c["line"]]
        seen[c["template"]] = c

templates = list(seen.values())
templates.sort(key=lambda c: c["lines"][0])

out = {
    "checker": CHECKER,
    "call_sites": len(calls),
    "distinct_templates": len(templates),
    "templates": templates,
}
json.dump(out, sys.stdout, indent=1, ensure_ascii=False)
print()
