#!/usr/bin/env python3
"""Syntax-check inline JavaScript blocks embedded in an HTML file."""
from __future__ import annotations

import re
import subprocess
import sys
import tempfile
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 2:
        print(f"usage: {sys.argv[0]} FILE.html", file=sys.stderr)
        return 2

    html_path = Path(sys.argv[1])
    html = html_path.read_text(encoding="utf-8")
    scripts = re.findall(r"<script([^>]*)>(.*?)</script>", html, flags=re.IGNORECASE | re.DOTALL)
    inline_scripts = [body for attrs, body in scripts if not re.search(r"\bsrc\s*=", attrs, flags=re.IGNORECASE)]
    if not inline_scripts:
        print(f"No inline JavaScript found in {html_path}", file=sys.stderr)
        return 1

    for index, source in enumerate(inline_scripts, start=1):
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".js") as temp:
            temp.write(source)
            temp.flush()
            result = subprocess.run(["node", "--check", temp.name], check=False)
        if result.returncode != 0:
            print(f"Inline JavaScript block {index} in {html_path} is invalid", file=sys.stderr)
            return result.returncode

    print(f"Checked {len(inline_scripts)} inline JavaScript block(s) in {html_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
