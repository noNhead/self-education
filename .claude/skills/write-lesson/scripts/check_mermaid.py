#!/usr/bin/env python3
"""Render every ```mermaid block in Markdown files and report the ones that fail.

Usage:
    python check_mermaid.py FILE.md [FILE.md ...]

Uses the Mermaid build the site already ships (web/node_modules/mermaid) inside a local
headless Chrome or Edge, so it checks exactly what the site will render, and adds no
dependencies. Set CHROME_PATH to point at a browser it does not find on its own.

Exit codes: 0 all diagrams render, 1 some fail, 2 the check could not run.
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
MERMAID_JS = REPO / "web" / "node_modules" / "mermaid" / "dist" / "mermaid.min.js"
FENCE_OPEN = re.compile(r"^ {0,3}(`{3,}|~{3,})\s*mermaid\s*$")

BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
]
BROWSER_COMMANDS = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]

PAGE = """<!doctype html><html><head><meta charset="utf-8"></head><body>
<script src="{mermaid}"></script>
<script>
const diagrams = {diagrams};
(async () => {{
  const out = [];
  mermaid.initialize({{ startOnLoad: false, securityLevel: 'strict' }});
  for (let i = 0; i < diagrams.length; i++) {{
    try {{
      const parsed = await mermaid.parse(diagrams[i]);
      await mermaid.render('d' + i, diagrams[i]);
      out.push({{ ok: true, type: parsed && parsed.diagramType }});
    }} catch (e) {{
      out.push({{ ok: false, error: String((e && e.message) || e) }});
    }}
  }}
  const pre = document.createElement('pre');
  pre.id = 'mermaid-check';
  pre.textContent = JSON.stringify(out);
  document.body.append(pre);
}})();
</script></body></html>"""


def find_browser():
    if os.environ.get("CHROME_PATH"):
        return os.environ["CHROME_PATH"]
    for path in BROWSERS:
        if Path(path).exists():
            return path
    for command in BROWSER_COMMANDS:
        found = shutil.which(command)
        if found:
            return found
    return None


def extract(path: Path):
    """(line number, source) for each mermaid block."""
    blocks, current, marker, start = [], None, "", 0
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if current is None:
            match = FENCE_OPEN.match(line)
            if match:
                current, marker, start = [], match.group(1), number
        elif line.strip().startswith(marker[0] * len(marker)) and not line.strip().strip(marker[0]):
            blocks.append((start, "\n".join(current)))
            current = None
        else:
            current.append(line)
    return blocks


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    files = [Path(arg) for arg in sys.argv[1:]]
    if not files:
        print(__doc__)
        return 2
    blocks = [(file, line, source) for file in files for line, source in extract(file)]
    if not blocks:
        print("No mermaid blocks found.")
        return 0
    if not MERMAID_JS.exists():
        print(f"Cannot check: {MERMAID_JS} is missing. Run `npm install` in web/ first.")
        return 2
    browser = find_browser()
    if not browser:
        print("Cannot check: no Chrome or Edge found. Set CHROME_PATH, or preview the page with the site's dev server.")
        return 2

    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "check.html"
        page.write_text(
            PAGE.format(mermaid=MERMAID_JS.as_uri(), diagrams=json.dumps([source for _, _, source in blocks]).replace("</", "<\\/")),
            encoding="utf-8",
        )
        command = [
            browser, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
            "--allow-file-access-from-files", f"--user-data-dir={Path(tmp) / 'profile'}",
            "--virtual-time-budget=15000", "--dump-dom", page.as_uri(),
        ]
        try:
            dom = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", timeout=120).stdout
        except subprocess.TimeoutExpired:
            print("Cannot check: the browser did not finish in 120 s.")
            return 2

    match = re.search(r'<pre id="mermaid-check">(.*?)</pre>', dom, re.S)
    if not match:
        print("Cannot check: the browser returned no result (Mermaid failed to load?).")
        return 2
    results = json.loads(html.unescape(match.group(1)))
    failed = 0
    for (file, line, _), result in zip(blocks, results):
        if result["ok"]:
            print(f"{file}:{line}: OK ({result.get('type')})")
        else:
            failed += 1
            message = " ".join(result["error"].split())
            print(f"{file}:{line}: ERROR {message[:400]}")
    print(f"\n{len(blocks) - failed} of {len(blocks)} diagrams render.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
