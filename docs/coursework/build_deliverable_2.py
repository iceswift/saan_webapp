"""Build the self-contained Deliverable 2 review PDF using Pandoc and Chrome."""

import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

from pypdf import PdfReader


COURSEWORK = Path(__file__).resolve().parent
ROOT = COURSEWORK.parent.parent
REPOSITORY = "https://github.com/iceswift/saan_webapp"
OUTPUT = ROOT / "output/coursework/Saan_CPE334_Deliverable_2_Review.pdf"
REPORT = "DELIVERABLE-2-WORKING-REPORT.md"
MAIN_BROWSER_REPORT = "D2-MAIN-LOCAL-BROWSER-EVIDENCE.md"
CONTRACTS = (
    "F05-REQUEST-QUOTE-CONTRACT.md",
    "F05-QUOTE-ACCEPTANCE-CONTRACT.md",
    "F06-FULFILLMENT-CONTRACT.md",
    "F06-CANCELLATION-CONTRACT.md",
    "F06-MESSAGING-REVIEW-CONTRACT.md",
    "F07-PRIVATE-RECORDS-CONTRACT.md",
    "F61-CUSTOMER-LANGUAGE-CONTRACT.md",
)
EVIDENCE = (
    "F05-ISSUE-48-EVIDENCE.md",
    "F05-ISSUE-49-EVIDENCE.md",
    "F06-ISSUE-50-EVIDENCE.md",
    "F06-ISSUE-51-EVIDENCE.md",
    "F06-ISSUE-52-EVIDENCE.md",
    "F07-ISSUE-54-EVIDENCE.md",
    "F09-ISSUE-56-EVIDENCE.md",
    "THEME-4-ISSUE-53-EVIDENCE.md",
    MAIN_BROWSER_REPORT,
    "F08-KEYBOARD-EVIDENCE.md",
    "SPRINT-3-REVIEW-RESULTS.md",
)
PLAN = "SPRINT-3-RETEST-AND-DEMO.md"
LEDGER = "DELIVERABLE-2-PDF-NOTES.md"
S1 = "reviews/supanut/deliverable-2-part-a"
F08 = "reviews/supanut/f08-shop-discovery"
S1_REPORT = f"{S1}/PART-A-HANDOFF.md"
F08_REPORT = f"{F08}/F08-VERIFICATION-REPORT.md"

CONTENTS = (
    ("A", "Sprint 1 continuity and changes", "D2-S1-01"),
    ("B", "Sprint 2 contracts and completion", "F-05, F-06 · D2-F05-01–02 · D2-F06-01–04"),
    ("C", "Sprint 3 progress and finish plan", "F-07–F-09 · D2-F07–09"),
    ("D", "Requirements, design and traceability", "FR-01–09 · BR-01–06 · NFR-01–05"),
    ("E", "Integrated release and reproduction", "#57–#59 · integrated regression"),
    ("contracts", "Feature contracts", "F-05, F-06, F-07 and #61"),
    ("evidence", "Selected execution evidence", "S1 and F-05–F-09"),
    ("finish", "Retest and completion plan", "#59"),
)

FIGURES = {
    S1_REPORT: (
        ("05-d2-buyer-reloaded-confirmed.png",
         "A1 · D2-S1-01D · The buyer reloads the confirmed installation and reads the saved appointment on a9d4cbd. The database recorded 02:00 UTC (09:00 ICT)."),
        ("06-d2-negative-stale-leadtime-rejection.png",
         "A2 · D2-S1-01E · The buyer's existing checkout rejects the stale lead time on a9d4cbd. The associated before/after database counts were unchanged."),
    ),
    F08_REPORT: (
        ("04-f08-shops-325px-large-dark.png",
         "C1 · F08-AC-03 · The directory at 325 CSS px with dark theme and large text on a9d4cbd. The measured document width was 325 CSS px."),
    ),
    MAIN_BROWSER_REPORT: (
        ("02-quote-readback.png",
         "B1 · F05-AC-05 · The buyer reopens the chosen THB 2,593 quote and the second offer on the local checkpoint fixture."),
        ("03-settlement-readback.png",
         "B2 · F06-AC-02 · The buyer reloads the completed repair and its saved mock payment amounts."),
        ("04-vow-pin-reloaded.png",
         "C2 · F07-AC-01 · The buyer reloads a newly saved private vow pin and sees the directions link."),
    ),
}

STYLE = """
@page {
  size: A4;
  margin: 17mm 17mm 19mm;
  @bottom-left { content: 'SAAN  /  CPE 334'; color: #504b46; font-size: 8pt; }
  @bottom-right { content: 'Page ' counter(page); color: #504b46; font-size: 8pt; }
}
* { box-sizing: border-box; }
body { margin: 0; color: #24211e; font: 10.3pt/1.39 'Segoe UI', Tahoma, sans-serif; }
h1, h2, h3, h4 { break-after: avoid; font-weight: 650; }
h1 { margin: 0 0 .5em; color: #8a2d20; font-size: 25pt; line-height: 1.15; break-before: page; }
h2 { font-size: 15pt; line-height: 1.22; margin: 1em 0 .38em; }
h3 { font-size: 12pt; margin: 1em 0 .35em; }
h4 { font-size: 11pt; margin: .75em 0 .28em; }
h1#cover { break-before: auto; }
p { margin: .35em 0 .75em; orphans: 2; widows: 2; overflow-wrap: anywhere; }
li { margin-bottom: .25em; }
a { color: #812b20; text-decoration: underline; overflow-wrap: anywhere; }
table { width: 100%; border-collapse: collapse; margin: .4em 0 1.05em; font-size: 9.6pt; orphans: 2; widows: 2; }
th, td { padding: .36em .48em; border: 1px solid #d8d1c9; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
th { background: #efe9e1; }
table:has(th:nth-child(2):last-child) th:first-child { width: 17%; }
td p, th p { margin: 0; }
tr { break-inside: avoid; }
thead { display: table-header-group; }
pre { font: 8.8pt/1.33 Consolas, monospace; padding: .65em; border-left: 3px solid #bda393; background: #f6f3ee; white-space: pre-wrap; overflow-wrap: anywhere; }
code { font-family: Consolas, Tahoma, monospace; }
figure { margin: .7em 0 1.1em; break-inside: avoid; }
figure img { display: block; max-width: 96%; max-height: 125mm; margin: auto; object-fit: contain; border: 1px solid #d8d1c9; }
figcaption { margin: .4em auto 0; max-width: 96%; font-size: 9.5pt; }
.review-status { background: #f4eae3; padding: .8em; margin: 1em 0; }
"""


def read_coursework(name):
    return (COURSEWORK / name).read_text(encoding="utf-8-sig")


def remap_links(markdown, source, embedded, revision):
    def replace(match):
        label, target = match.groups()
        if target.startswith(("https:", "http:", "#", "mailto:")):
            return match[0]
        path, _, fragment = target.partition("#")
        absolute = (source.parent / path.strip("<>")).resolve()
        if not absolute.is_relative_to(ROOT):
            return label
        key = absolute.relative_to(COURSEWORK).as_posix() if absolute.is_relative_to(COURSEWORK) else ""
        if key in embedded:
            return f"[{label}](#{embedded[key]})"
        if absolute.is_file() and revision:
            url = f"{REPOSITORY}/blob/{revision}/{absolute.relative_to(ROOT).as_posix()}"
            return f"[{label}]({url}{'#' + fragment if fragment else ''})"
        return label

    return re.sub(r"(?<!!)\[([^\]\n]+)\]\(([^)\s]+)\)", replace, markdown)


def widen_registers(markdown):
    def cells(line):
        return [cell.strip() for cell in re.split(r"(?<!\\)\|", line.strip()[1:-1])]

    def format_table(match):
        rows = [cells(line) for line in match[0].splitlines()]
        headers = rows[0]
        if len(headers) < 6 or any(len(row) != len(headers) for row in rows):
            return match[0]
        records = []
        for row in rows[2:]:
            records.append(f"**{headers[0]}** {row[0]} · **{headers[1]}** {row[1]}")
            records.append("\n".join(f"- **{title}** {value}" for title, value in zip(headers[2:], row[2:])))
        return "\n\n".join(records) + "\n"

    return re.sub(r"(?m)^\|[^\n]+\|\r?\n\|[ :|\-]+\|\r?\n(?:\|[^\n]+\|\r?\n?)+",
                  format_table, markdown)


def render_source(revision, page_map):
    contents = [
        f"| [{title}](#{key}) | {ids} | {page_map.get(key, '—')} |"
        for key, title, ids in CONTENTS
    ]
    cover = [
        "# Saan · Project Deliverable 2 {#cover}",
        "CPE 334 Software Engineering · Semester 1/2026 · Theme 4",
        "Team Shrine seller · EN-021_P4",
        "**Suwiwat Sinsomboon** 67070503444  \n**Supanut Sopha** 67070503441",
        f"[Project repository]({REPOSITORY})",
        '<div class="review-status">',
        "",
        "**Review copy**. The accepted Sprint 2 release, submitted candidate and serving GCP revision are confirmed only after the applicable approvals and deployed checks. Part E records the current evidence by revision.",
        "",
        "</div>",
        "## Assessment contents",
        "| Section | Evidence identifiers | PDF page |",
        "| --- | --- | ---: |",
        *contents,
    ]
    embedded = {name: Path(name).stem.lower() for name in (
        *CONTRACTS, *EVIDENCE, S1_REPORT, F08_REPORT, PLAN, LEDGER,
    )}
    report = read_coursework(REPORT)
    report = re.sub(r"^# [^\n]+\n.*?(?=^## A )", "", report, flags=re.MULTILINE | re.DOTALL)
    report = re.sub(r"^(#{2,6}) (.+)$", lambda m: f"{m[1][1:]} {m[2]}", report, flags=re.MULTILINE)
    for key, title, _ in CONTENTS[:5]:
        old = f"# {key} — {title}"
        if old not in report:
            raise ValueError(f"Missing assessment heading: {old}")
        report = report.replace(old, f"# {key} — {title} {{#{key}}}", 1)
    sections = ["\n\n".join(cover[:10]) + "\n\n" + "\n".join(cover[10:]),
                widen_registers(remap_links(report, COURSEWORK / REPORT, embedded, revision))]

    def include(name):
        markdown = read_coursework(name)
        markdown = re.sub(r"^(#{1,5}) (.+)$", r"#\1 \2", markdown, flags=re.MULTILINE)
        markdown = re.sub(r"^(## [^\n]+)", rf"\1 {{#{embedded[name]}}}", markdown, count=1)
        sections.append(widen_registers(remap_links(markdown, COURSEWORK / name, embedded, revision)))
        image_dir = COURSEWORK / "evidence/d2-main-local" if name == MAIN_BROWSER_REPORT else (COURSEWORK / name).parent / "screenshots"
        for image, caption in FIGURES.get(name, ()):
            uri = (image_dir / image).as_uri()
            sections.append(f'<figure><img src="{uri}" alt=""><figcaption>{caption}</figcaption></figure>')

    sections.append("# Feature contracts {#contracts}")
    for name in CONTRACTS:
        include(name)
    sections.append("# Selected execution evidence {#evidence}")
    for name in (LEDGER, S1_REPORT, *EVIDENCE, F08_REPORT):
        include(name)
    sections.append("# Retest and completion plan {#finish}")
    include(PLAN)
    return "\n\n".join(sections) + "\n"


def chrome_executable():
    candidates = [
        shutil.which("chrome"),
        shutil.which("chromium"),
        Path(os.environ.get("ProgramFiles", "C:/Program Files")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("ProgramFiles(x86)", "C:/Program Files (x86)"))
        / "Microsoft/Edge/Application/msedge.exe",
    ]
    for path in candidates:
        if path and Path(path).is_file():
            return str(path)
    raise SystemExit("Chrome, Chromium or Edge was not found. Set --browser to its executable.")


def print_pdf(markdown, browser, workdir, destination):
    source = workdir / "source.md"
    source.write_text(markdown, encoding="utf-8")
    fragment = subprocess.run(
        ["pandoc", "--from=gfm+attributes", "--to=html5", "--wrap=none", str(source)],
        check=True, capture_output=True, encoding="utf-8",
    ).stdout
    html = workdir / "report.html"
    html.write_text(f'<!doctype html><html lang="en"><meta charset="utf-8">'
                    f'<title>Saan · CPE 334 Deliverable 2</title><style>{STYLE}</style>'
                    f"<body>{fragment}</body></html>", encoding="utf-8")
    subprocess.run(
        [browser, "--headless", "--disable-gpu", "--disable-extensions", "--no-first-run",
         "--no-pdf-header-footer", f"--user-data-dir={workdir / 'chrome'}",
         f"--print-to-pdf={destination}", html.as_uri()],
        check=True, capture_output=True, timeout=120,
    )
    return PdfReader(destination)


def measure_pages(reader):
    pages = [" ".join(page.extract_text().split()) for page in reader.pages]
    page_map = {}
    for key, title, _ in CONTENTS:
        marker = f"{key} — {title}" if len(key) == 1 else title
        for number, page in enumerate(pages[1:], start=2):
            if marker in page:
                page_map[key] = number
                break
        else:
            raise ValueError(f"Could not locate section in PDF: {marker}")
    if tuple(page_map.values()) != tuple(sorted(set(page_map.values()))):
        raise ValueError(f"Section page numbers are ambiguous: {page_map}")
    if "67070503444" not in pages[0] or "67070503441" not in pages[0]:
        raise ValueError("Both student IDs must appear on the first page.")
    return page_map


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    parser.add_argument("--browser", help="Chrome, Chromium or Edge executable")
    parser.add_argument("--revision", default=None, help="Published source revision for repository evidence links")
    args = parser.parse_args()
    out = args.output.resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="saan-d2-") as temporary:
        workdir = Path(temporary)
        destination = workdir / "proof.pdf"
        browser = args.browser or chrome_executable()
        proof = print_pdf(render_source(args.revision, {}), browser, workdir, destination)
        page_map = measure_pages(proof)
        reader = print_pdf(render_source(args.revision, page_map), browser, workdir, destination)
        if measure_pages(reader) != page_map:
            raise ValueError("The populated contents changed section pagination.")
        shutil.copyfile(destination, out)
        print(f"{len(reader.pages)} pages · {page_map}\n{out}")


if __name__ == "__main__":
    main()
