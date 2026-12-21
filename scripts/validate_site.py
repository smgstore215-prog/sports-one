#!/usr/bin/env python3
"""Structural HTML checks and inline JavaScript syntax validation."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}
errors = []

class Checker(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.stack = []
        self.html_seen = self.head_seen = self.body_seen = self.title_seen = False
        self.inline_scripts = []
        self.script_parts = None

    def handle_starttag(self, tag, attrs):
        if tag == "html": self.html_seen = True
        if tag == "head": self.head_seen = True
        if tag == "body": self.body_seen = True
        if tag == "title": self.title_seen = True
        if tag == "script" and not dict(attrs).get("src"):
            self.script_parts = []
        if tag not in VOID: self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_data(self, data):
        if self.script_parts is not None:
            self.script_parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.script_parts is not None:
            self.inline_scripts.append("".join(self.script_parts))
            self.script_parts = None
        if tag in VOID:
            return
        if tag not in self.stack:
            errors.append(f"{self.path}: unexpected closing </{tag}>")
            return
        if self.stack[-1] != tag:
            errors.append(f"{self.path}: </{tag}> closes while <{self.stack[-1]}> is still open")
            if tag in self.stack:
                self.stack = self.stack[:len(self.stack) - 1 - self.stack[::-1].index(tag)]
            return
        self.stack.pop()

pages = sorted(p for p in ROOT.rglob("*.html")
               if ".git" not in p.parts and "node_modules" not in p.parts)
if not pages:
    print("ERROR: no HTML pages found")
    sys.exit(1)

inline_count = 0
for page in pages:
    relative = page.relative_to(ROOT)
    parser = Checker(relative)
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        errors.append(f"{relative}: parser error: {exc}")
    if not parser.html_seen: errors.append(f"{relative}: missing <html>")
    if not parser.head_seen: errors.append(f"{relative}: missing <head>")
    if not parser.body_seen: errors.append(f"{relative}: missing <body>")
    if not parser.title_seen: errors.append(f"{relative}: missing <title>")
    if parser.stack: errors.append(f"{relative}: unclosed tags: {', '.join(parser.stack[-8:])}")

    for index, source in enumerate(parser.inline_scripts, start=1):
        if not source.strip():
            continue
        inline_count += 1
        try:
            result = subprocess.run(
                ["node", "--check", "--input-type=commonjs"],
                input=source, text=True, capture_output=True, check=False
            )
            if result.returncode:
                detail = (result.stderr or result.stdout).strip()
                errors.append(f"{relative}: inline script {index} syntax error: {detail}")
        except FileNotFoundError:
            errors.append("Node.js is required to validate inline scripts.")

if errors:
    print("\n".join("ERROR: " + item for item in errors))
    sys.exit(1)

print(f"Validated {len(pages)} HTML pages and {inline_count} inline JavaScript blocks.")
