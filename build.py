#!/usr/bin/env python3
"""Assemble the deployable site into ./site.

Text files are copied as-is. Binary files are stored in this repo as
base64 text with a .b64 suffix (the upload tooling only carries UTF-8);
they are decoded back to their real names here.
"""
import base64, os, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "site")
SKIP_FILES = {"build.py", "pym-manifest.json", "wrangler.toml", "README.md", "QA_SETUP.md", "package.json", "QA_REPORT.md", "MANIFEST.json"}
SKIP_DIRS = {".git", "site"}

if os.path.exists(OUT):
    shutil.rmtree(OUT)
count = 0
for dirpath, dirnames, filenames in os.walk(ROOT):
    rel_dir = os.path.relpath(dirpath, ROOT)
    if rel_dir.split(os.sep)[0] in SKIP_DIRS:
        continue
    for fn in filenames:
        if rel_dir == "." and fn in SKIP_FILES:
            continue
        src = os.path.join(dirpath, fn)
        rel = os.path.relpath(src, ROOT)
        if fn.endswith(".b64"):
            dst = os.path.join(OUT, rel[:-4])
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(src, "r") as f, open(dst, "wb") as g:
                g.write(base64.b64decode(f.read().strip()))
        else:
            dst = os.path.join(OUT, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy(src, dst)
        count += 1
print(f"build.py: assembled {count} files into site/")
