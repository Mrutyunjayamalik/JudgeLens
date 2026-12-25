# Build with Codex · evidence pack

**Project** JudgeLens. **Model family identified in this session** GPT-6 via Codex. No other model ID is claimed. [Live website](https://judgelens-contest-lab.happynylon65.chatgpt.site/) · [Source and history](https://github.com/Mrutyunjayamalik/JudgeLens/commits/main/) This record describes development and does not establish eligibility dates or contest results.

| Stage | Evidence |
| --- | --- |
| Understand | The user asked for research on GFG and OpenAI before choosing a project. The README links both firsthand sources. A previous unrelated prototype was excluded from this repository. |
| Plan | Commit 91399e7 captured the finite domain, counterexample ordering, checker repair and release requirements. |
| Build | Commit 4042455 introduced the engine, 50 exercises, CLI and pull-request gate. Commit f8c3c3b introduced the responsive browser interface, trusted-code worker and held-out measurements. |
| Test | 25 Node checks, a full benchmark replay, CLI gate checks and headless Edge browser tests. Both the source and bundled page were launched from local files. The browser test exercises the sample, editing, invalid solver handling, custom code, benchmark drill-down and 390 px layout. |
| Review | Browser testing exposed test deletion by reference identity. Comparing input values fixed it. Screen inspection also exposed a visible hidden importer and a stray tab scrollbar. The held-out evaluation exposed 15 remaining misses. |
| Document | README, measurement notes, pilot protocol, CLI sample files and a captioned walkthrough. |
| Ship | Public site, GitHub repository, standalone HTML and a captioned 90-second WebM of the array audit flow. |
| Automate | .github/workflows/audit.yml runs tests, benchmark verification, bundle checks and a published-suite gate. [Hosted checks passed on commit 0d33637](https://github.com/Mrutyunjayamalik/JudgeLens/actions/runs/51788192992). |

## Codex capabilities used

Research, project scoping, JavaScript and CSS authoring, test design, Git history, PowerShell, browser automation, screenshot review, test-driven debugging and video production. The original reviewer and the contest reviewer both completed live requests with the signed-in Codex CLI. The maze review is recorded in data/live-maze.json. Live calls are optional and excluded from CI. No external contestant feedback or third-party code review is claimed.

## Demo reproduction

Use node browser-check.js --capture to capture the UI. On Windows with Pillow, NumPy and OpenCV installed, run python docs/make_demo.py to generate the 900-frame video. Runtime users need none of these packages.

## Attribution

The repository uses the local placeholder identity JudgeLens contributor. The authenticated repository owner published the code. No challenge award or eligibility is implied.

## Contest lab extension

The user requested real programming tasks, three additional languages and working AI. Codex researched four public CSES formats, implemented semantic checkers and generated independent test inputs. The local runner passed 24 cases, including four stress cases. The faulty C++ example passed 2/5. Cross-language tests compared Java prefix sums with a Python brute-force reference, including a result exceeding a signed 32-bit integer. A first C++ run exposed a missing runtime library. Static linking fixed it. Headless Edge checked the failed verdict and a successful Python run at desktop and narrow widths. The AI backend was tested directly with the real CLI. The original walkthrough covers the array audit flow.

## Public edition

Commit 0d33637 separated the public site from trusted native execution. The public page validates answers locally. It asks before sending code to Wandbox. The assistant searches domain-specific test families and ranks legal inputs using a three-nearest-neighbor model after a run. No account is needed for those features. The optional browser language model was unavailable in the test browser. Hosted Codex inference is not included. Source, tests and reports are linked from [the submission guide](SUBMISSION.md).

During live testing a Java request timed out. I added a longer timeout and one retry for temporary service errors. The production test runner is available as node browser-check.js --live. It sends only the included examples and generated cases. Timing and availability depend on Wandbox.

## Final live browser verification

The deployed UI ran real programs through Wandbox. Each suite included one new input selected through Find edge cases. Sum of Two Values (Pair.cpp) passed 6/6, Road Construction (Roads.java) passed 5/5, and Palindrome Reorder (pal.py) passed 7/7. The page switched to verdict-based ranking after each run. These 18 checks are project fixtures, not official CSES submissions. [Download the two-page evidence pack](JudgeLens-Evidence.pdf).
