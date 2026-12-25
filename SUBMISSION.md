# JudgeLens — Who tests the judge?

## Submission links

- Live project — https://judgelens-contest-lab.happynylon65.chatgpt.site/
- Direct audit demo — https://judgelens-contest-lab.happynylon65.chatgpt.site/audits.html
- Public GitHub repository — https://github.com/Mrutyunjayamalik/JudgeLens
- Codex evidence pack — https://github.com/Mrutyunjayamalik/JudgeLens/blob/main/EVIDENCE.md
- Setup and usage — https://github.com/Mrutyunjayamalik/JudgeLens/blob/main/README.md
- Benchmark results — https://github.com/Mrutyunjayamalik/JudgeLens/blob/main/data/benchmark.json
- Automated checks — https://github.com/Mrutyunjayamalik/JudgeLens/actions

## One-line description

JudgeLens helps coding problem setters find wrong solutions that pass, valid answers that fail, and the smallest tests that expose both problems.

## Project description

A coding judge can be wrong in two directions. A weak suite may give full marks to broken code. A strict output comparison may reject a valid alternative. I built JudgeLens with Codex to make both failures reproducible.

In the audit workbench, a setter can inspect a counterexample, preview a change to the tests or checker, and rerun the audit. In Contest Lab, users can try C++, Java and Python against four public contest formats. An in-browser assistant proposes edge cases and ranks them using previous verdicts. A separate optional local Codex integration generates and validates additional tests.

I evaluated the repair method on 50 exercises with 300 seeded faults. On 100 faults held out from repair design, detection rose from 73 to 85. The remaining 15 misses are inspectable. These results measure this synthetic benchmark only.

## How I used Codex

I used Codex throughout all eight stages, from researching judging failures to defining acceptance criteria, implementing the checkers, writing negative tests, reproducing UI bugs, documenting the benchmark, deploying the site and configuring GitHub Actions. In a live review, the Codex CLI proposed three maze tests. One placed disconnected cells next to each other in flattened memory, exposing a potential row-boundary mistake.

## Judge walkthrough

1. Open the live project and choose Array audits. Select Valid tie rejected. In [0, 0], either index is legal.
2. Choose Preview repair and Apply & rerun. Detection rises from 1/4 to 4/4 in this example.
3. In Benchmark, inspect Duplicate budget to reproduce a held-out failure.
4. Return to Contest lab and choose Find edge cases. Inspect a suggestion and add it. Run local demo for an instant fixed example. To execute the editor, use Run on Wandbox and confirm the public-code transfer.

## Technology

JavaScript, HTML, CSS, Node.js, C++17, Java, Python 3, Codex CLI, GitHub Actions, ChatGPT Sites and Wandbox.
