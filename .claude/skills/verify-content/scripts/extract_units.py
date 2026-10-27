#!/usr/bin/env python3
"""Number every checkable unit in a content Markdown file.

Usage:
    python extract_units.py FILE [--code-dir DIR]

Prints a coverage checklist for the verify-content skill: frontmatter keys,
then every heading, sentence, list item, table row, code block and footnote
with its line number, plus flags for text that needs extra care. With
--code-dir, each fenced code block is also written to DIR so it can be run.

Standard library only. Sentence splitting is heuristic, so treat the output
as a checklist of what to look at, not as the final list of atomic claims.
"""
import argparse
import re
import sys
from pathlib import Path

ABSOLUTE = re.compile(
    r"\b(always|never|only|all|every|none|nothing|everything|impossible|"
    r"guarantee[sd]?|cannot|can't|no way|completely|entirely|exactly|"
    r"всегда|никогда|только|все|всё|каждый|каждая|каждое|невозможно|"
    r"гарантир\w*|нельзя|полностью|ровно)\b",
    re.IGNORECASE,
)
OPINION = re.compile(
    r"\b(best|better|worse|worst|should|recommended|prefer\w*|good practice|"
    r"bad practice|fastest|slowest|most popular|industry standard|modern|"
    r"лучш\w*|следует|рекоменд\w*|стоит|предпочтительн\w*|популярн\w*)\b",
    re.IGNORECASE,
)
NUMBER = re.compile(r"\d")
FOOTREF = re.compile(r"\[\^([^\]]+)\](?!:)")
FOOTDEF = re.compile(r"^\[\^([^\]]+)\]:\s*(.*)")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})\s*([\w+#.-]*)")
HEADING = re.compile(r"^(#{1,6})\s+(.*)")
LIST_ITEM = re.compile(r"^(\s*)([-*+]|\d+[.)])\s+(.*)")
TABLE_SEP = re.compile(r"^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$")
INLINE_CODE = re.compile(r"`[^`]*`")
URL = re.compile(r"\(https?://[^)]*\)|https?://\S+")
SENT_SPLIT = re.compile(r"(?<=[.!?])\s+(?=[\"'(\[*_`]*[A-ZА-ЯЁ0-9])")
ABBREVIATIONS = ("e.g.", "i.e.", "etc.", "vs.", "cf.", "approx.", "т.е.", "т.д.", "т.п.", "напр.", "см.")
SNIPPET_MARK = "<!-- snippet -->"

EXTENSIONS = {
    "python": "py", "py": "py", "javascript": "js", "js": "js", "typescript": "ts",
    "ts": "ts", "go": "go", "rust": "rs", "rs": "rs", "java": "java", "sql": "sql",
    "bash": "sh", "sh": "sh", "shell": "sh", "powershell": "ps1", "yaml": "yaml",
    "yml": "yaml", "json": "json", "toml": "toml", "html": "html", "css": "css",
    "mermaid": "mmd", "dockerfile": "Dockerfile",
}

REQUIRED_KEYS = {
    "lesson": ["id", "title", "lang", "track", "module", "order", "level",
               "interview_relevance", "prerequisites", "sources", "verification"],
    "translation": ["id", "lang", "title", "translation_of", "source_commit", "verification"],
    "track": ["key", "title", "lang", "status"],
}


def split_frontmatter(lines):
    """Return (keys, values, first_body_index) for a leading YAML block."""
    if not lines or lines[0].strip() != "---":
        return [], {}, 0
    for end in range(1, len(lines)):
        if lines[end].strip() == "---":
            keys, values = [], {}
            for line in lines[1:end]:
                m = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.*)", line)
                if m:
                    keys.append(m.group(1))
                    values[m.group(1)] = m.group(2).strip()
            return keys, values, end + 1
    return [], {}, 0


def file_kind(path, keys):
    if "key" in keys:
        return "track"
    if re.match(r"^questions(\.[\w-]+)?\.md$", path.name):
        return "questions"
    if "translation_of" in keys or re.match(r"^README\.[\w-]+\.md$", path.name):
        return "translation"
    return "lesson"


def sentences(text):
    parts = SENT_SPLIT.split(text)
    merged = []
    for part in parts:
        if merged and merged[-1].endswith(ABBREVIATIONS):
            merged[-1] += " " + part
        else:
            merged.append(part)
    return [p.strip() for p in merged if p.strip()]


def flags_for(text, kind):
    plain = URL.sub("", INLINE_CODE.sub("", text))
    flags = []
    if ABSOLUTE.search(plain):
        flags.append("ABS")
    if OPINION.search(plain):
        flags.append("OPINION")
    if NUMBER.search(plain):
        flags.append("NUM")
    if kind in ("para", "list", "quote", "table") and not FOOTREF.search(text):
        flags.append("NOCITE")
    return flags


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("file", type=Path)
    parser.add_argument("--code-dir", type=Path, help="write fenced code blocks here")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    lines = args.file.read_text(encoding="utf-8").splitlines()
    keys, values, start = split_frontmatter(lines)
    kind = file_kind(args.file, keys)

    units = []          # (line_no, kind, text, flags)
    code_blocks = []    # (index, start, end, lang, snippet, written_path)
    footnotes_defined = {}
    footnotes_used = set()
    block = []          # pending (line_no, text) for the current paragraph-like block
    block_kind = None
    snippet_pending = False

    def flush():
        nonlocal block, block_kind
        if not block:
            return
        joined, offsets = "", []
        for line_no, text in block:
            offsets.append((len(joined), line_no))
            joined += text.strip() + " "
        has_ref = bool(FOOTREF.search(joined))
        cursor = 0
        for sentence in sentences(joined):
            pos = joined.find(sentence, cursor)
            cursor = pos + len(sentence)
            line_no = max(ln for off, ln in offsets if off <= max(pos, 0))
            flags = flags_for(sentence, block_kind)
            if has_ref and "NOCITE" in flags:
                flags.remove("NOCITE")  # a footnote elsewhere in the same block may cover it
            units.append((line_no, block_kind, sentence, flags))
        block, block_kind = [], None

    i = start
    while i < len(lines):
        line = lines[i]
        line_no = i + 1
        stripped = line.strip()

        fence = FENCE.match(line)
        if fence:
            flush()
            marker, lang = fence.group(1), fence.group(2).lower()
            body, j = [], i + 1
            while j < len(lines) and not (lines[j].strip().startswith(marker[0] * len(marker))
                                          and lines[j].strip().strip(marker[0]) == ""):
                body.append(lines[j])
                j += 1
            index = len(code_blocks) + 1
            written = None
            if args.code_dir and lang != "mermaid":
                args.code_dir.mkdir(parents=True, exist_ok=True)
                ext = EXTENSIONS.get(lang, "txt")
                if ext == "Dockerfile":  # docker build expects this exact file name
                    target = args.code_dir / f"B{index:02d}-L{line_no}" / "Dockerfile"
                else:
                    target = args.code_dir / f"B{index:02d}-L{line_no}.{ext}"
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text("\n".join(body) + "\n", encoding="utf-8")
                written = target
            code_blocks.append((index, line_no, j + 1, lang or "(none)", snippet_pending, written))
            label = "diagram" if lang == "mermaid" else "code"
            units.append((line_no, label, f"B{index:02d} {lang or '(no language tag)'} "
                          f"lines {line_no}-{j + 1}" + (" [snippet]" if snippet_pending else ""), []))
            snippet_pending = False
            i = j + 1
            continue

        if stripped == SNIPPET_MARK:
            flush()
            snippet_pending = True
        elif stripped.startswith("<!--"):
            flush()
            while "-->" not in lines[i] and i + 1 < len(lines):
                i += 1
        elif not stripped:
            flush()
        elif FOOTDEF.match(stripped):
            flush()
            m = FOOTDEF.match(stripped)
            footnotes_defined[m.group(1)] = line_no
            units.append((line_no, "footnote", stripped, []))
        elif HEADING.match(stripped):
            flush()
            units.append((line_no, "heading", stripped, flags_for(stripped, "heading")))
        elif stripped.startswith("|"):
            flush()
            if not TABLE_SEP.match(stripped):
                is_head = i + 1 < len(lines) and TABLE_SEP.match(lines[i + 1].strip())
                row_kind = "table-head" if is_head else "table"
                units.append((line_no, row_kind, stripped, flags_for(stripped, row_kind)))
        elif LIST_ITEM.match(line):
            flush()
            block_kind = "list"
            block = [(line_no, LIST_ITEM.match(line).group(3))]
        elif stripped.startswith(">"):
            if block_kind != "quote":
                flush()
                block_kind = "quote"
            block.append((line_no, stripped.lstrip("> ")))
        else:
            if block_kind is None:
                block_kind = "para"
            block.append((line_no, stripped))
        i += 1
    flush()

    for _, unit_kind, text, _ in units:
        if unit_kind != "footnote":
            footnotes_used.update(FOOTREF.findall(text))

    print(f"# extract_units: {args.file}")
    print(f"kind: {kind} | lines: {len(lines)}")
    print(f"frontmatter keys: {', '.join(keys) if keys else '(none)'}")
    required = REQUIRED_KEYS.get(kind)
    if required:
        missing = [k for k in required if k not in keys]
        print(f"missing required keys: {', '.join(missing) if missing else 'none'}")
    else:
        print("required keys: schema not fixed for this file kind yet; check docs/content-format.md")
    for key in ("lang", "applies_to", "level", "translation_of", "source_commit"):
        if key in values:
            print(f"{key}: {values[key]}")

    print("\n## Units")
    for n, (line_no, unit_kind, text, flags) in enumerate(units, 1):
        flag_text = f"  [{','.join(flags)}]" if flags else ""
        print(f"U{n:03d}  L{line_no:<4} {unit_kind:<10} {text}{flag_text}")

    print("\n## Code blocks")
    if not code_blocks:
        print("(none)")
    for index, first, last, lang, snippet, written in code_blocks:
        extra = " [snippet: do not execute]" if snippet else ""
        target = f" -> {written}" if written else ""
        print(f"B{index:02d}  L{first}-{last}  {lang}{extra}{target}")

    print("\n## Footnotes")
    print(f"defined: {', '.join(footnotes_defined) or '(none)'}")
    undefined = sorted(footnotes_used - set(footnotes_defined))
    unused = sorted(set(footnotes_defined) - footnotes_used)
    print(f"referenced but NOT defined: {', '.join(undefined) or 'none'}")
    print(f"defined but never referenced: {', '.join(unused) or 'none'}")

    counts = {flag: sum(flag in u[3] for u in units) for flag in ("ABS", "OPINION", "NUM", "NOCITE")}
    untagged = sum(1 for b in code_blocks if b[3] == "(none)")
    print("\n## Summary")
    print(f"units: {len(units)} (flagged ABS {counts['ABS']}, OPINION {counts['OPINION']}, "
          f"NUM {counts['NUM']}, NOCITE {counts['NOCITE']}) | code blocks: {len(code_blocks)} "
          f"(snippets {sum(b[4] for b in code_blocks)}, missing language tag {untagged}) | "
          f"footnotes: {len(footnotes_defined)} defined, {len(undefined)} undefined")


if __name__ == "__main__":
    main()
