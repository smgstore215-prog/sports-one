#!/usr/bin/env python3
"""Static safety and completeness checks for the SPORTS ONE ID onboarding prototype."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "prototypes/account-onboarding/index.html"

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.labels = []
        self.controls = []
        self.buttons = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            if a["id"] in self.ids:
                raise AssertionError("duplicate id: " + a["id"])
            self.ids.add(a["id"])
        if tag == "label" and a.get("for"):
            self.labels.append(a["for"])
        if tag in {"input", "select", "textarea"} and a.get("id"):
            self.controls.append(a["id"])
        if tag == "button":
            self.buttons.append(a)

if not PAGE.is_file():
    sys.exit("ERROR: onboarding prototype is missing")
source = PAGE.read_text(encoding="utf-8")
parser = Audit()
parser.feed(source)
parser.close()

required_panels = [f'data-panel="{i}"' for i in range(5)]
for token in required_panels:
    if token not in source:
        sys.exit("ERROR: onboarding step missing: " + token)
for token in ["data-start=\"register\"", "data-start=\"signin\"",
              'id="roles"', 'id="sports"', 'id="goals"',
              'id="review"', 'id="finish"', 'id="terms"',
              "aria-pressed=\"false\"", "role=\"status\""]:
    if token not in source:
        sys.exit("ERROR: onboarding control/accessible state missing: " + token)

unlabelled = sorted(set(parser.controls) - set(parser.labels))
if unlabelled:
    sys.exit("ERROR: form controls lack associated labels: " + ", ".join(unlabelled))

for forbidden in [r"localStorage", r"sessionStorage", r"fetch\s*\(", r"XMLHttpRequest",
                  r"sendBeacon", r"document\.cookie", r"indexedDB"]:
    if re.search(forbidden, source, re.I):
        sys.exit("ERROR: prototype must remain local-only; found " + forbidden)

if not re.search(r"do not enter real personal information", source, re.I):
    sys.exit("ERROR: prototype safety notice missing")
if "Roles describe your context; they do not grant permissions." not in source:
    sys.exit("ERROR: role/permission boundary notice missing")
if "No information is submitted" not in source:
    sys.exit("ERROR: local-only submission notice missing")

print("Validated SPORTS ONE ID onboarding steps, labelled controls, accessibility states and local-only safety boundaries.")
