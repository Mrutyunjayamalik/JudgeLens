# Build with Codex · evidence pack

**Project** JudgeLens. **Model family identified in this session** GPT-6 via Codex. No other model ID is claimed. Project work is local. This record describes development and does not establish eligibility dates or contest results.

| Stage | Evidence |
| --- | --- |
| Understand | The user asked for research on GFG and OpenAI before choosing a project. The README links both firsthand sources. A previous unrelated prototype was excluded from this repository. |
| Plan | Commit 91399e7 captured the finite domain, counterexample ordering, checker repair and release requirements. |
| Build | Commit 4042455 introduced the engine, 50 exercises, CLI and pull-request gate. Commit f8c3c3b introduced the responsive browser interface, trusted-code worker and held-out measurements. |
| Test | 21 Node checks, a full benchmark replay, CLI gate checks and headless Edge browser tests. Both the source and bundled page were launched from local files. The browser test exercises the sample, editing, invalid solver handling, custom code, benchmark drill-down and 390 px layout. |
| Review | Browser testing exposed test deletion by reference identity. Comparing input values fixed it. Screen inspection also exposed a visible hidden importer and a stray tab scrollbar. The held-out evaluation exposed 15 remaining misses. |
| Document | README, measurement notes, pilot protocol, CLI sample files and a captioned walkthrough. |
| Ship | Local standalone HTML, source package and a 90-second silent WebM. No public URL or hosted release claimed. |
| Automate | .github/workflows/audit.yml runs tests, benchmark verification, bundle checks and a published-suite gate. GitHub-hosted status is unverified. |

## Codex capabilities used

Research, project scoping, JavaScript and CSS authoring, test design, Git history, PowerShell, browser automation, screenshot review, test-driven debugging and video production. The original reviewer and the contest reviewer both completed live requests with the signed-in Codex CLI. The maze review is recorded in data/live-maze.json. Live calls are optional and excluded from CI. No external contestant feedback or third-party code review is claimed.

## Demo reproduction

Use node browser-check.js --capture to capture the UI. On Windows with Pillow, NumPy and OpenCV installed, run python docs/make_demo.py to generate the 900-frame video. Runtime users need none of these packages.

## Submission checklist

Confirm workshop date, one-month eligibility and authorship details. Review the commits, which use the local placeholder identity JudgeLens contributor. Publish this repository alone with its full history. Attach the offline build and walkthrough to a release. Supply the repository link, release link and this evidence pack. Include genuine session excerpts if requested. Do not claim hosted checks or field results until they exist.


## Contest lab extension

The user requested real programming tasks, three additional languages and working AI. Codex researched four public CSES formats, implemented semantic checkers and generated independent test inputs. The local runner passed 24 cases, including four stress cases. The faulty C++ example passed 2/5. Cross-language tests compared Java prefix sums with a Python brute-force reference, including a result exceeding a signed 32-bit integer. A first C++ run exposed a missing runtime library. Static linking fixed it. Headless Edge checked the failed verdict and a successful Python run at desktop and narrow widths. The AI backend was tested directly with the real CLI. No claim is made that GitHub Actions has run, that the original video covers Contest lab, or that a remote judge accepted any submission.
