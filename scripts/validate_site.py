#!/usr/bin/env python3
"""Lightweight structural checks for SPORTS ONE HTML pages (no dependencies)."""
from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}
errors = []

class Checker(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.stack = []
        self.html_seen = False
        self.head_seen = False
        self.body_seen = False
        self.title_seen = False

    def handle_starttag(self, tag, attrs):
        if tag == "html": self.html_seen = True
        if tag == "head": self.head_seen = True
        if tag == "body": self.body_seen = True
        if tag == "title": self.title_seen = True
        if tag not in VOID: self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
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

for page in pages:
    parser = Checker(page.relative_to(ROOT))
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        errors.append(f"{page.relative_to(ROOT)}: parser error: {exc}")
    if not parser.html_seen: errors.append(f"{page.relative_to(ROOT)}: missing <html>")
    if not parser.head_seen: errors.append(f"{page.relative_to(ROOT)}: missing <head>")
    if not parser.body_seen: errors.append(f"{page.relative_to(ROOT)}: missing <body>")
    if not parser.title_seen: errors.append(f"{page.relative_to(ROOT)}: missing <title>")
    if parser.stack: errors.append(f"{page.relative_to(ROOT)}: unclosed tags: {', '.join(parser.stack[-8:])}")

if errors:
    print("\n".join("ERROR: " + item for item in errors))
    sys.exit(1)

print(f"Validated {len(pages)} HTML pages: document structure and tag nesting look consistent.")
