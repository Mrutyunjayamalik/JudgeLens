# JudgeLens

[Launch Contest Lab](https://judgelens-contest-lab.happynylon65.chatgpt.site/) · [Try the audit demo](https://judgelens-contest-lab.happynylon65.chatgpt.site/audits.html) · [Codex evidence](EVIDENCE.md) · [Judge walkthrough](SUBMISSION.md)

**Start here** · Click **Array audits** on the live site, inspect **Valid tie rejected**, then choose **Preview repair** and **Apply & rerun**. No installation required.

## Contest lab · C++17, Java, Python and live Codex

Extract the complete release and start **Start-JudgeLens.cmd** on Windows with Node.js 24. On other systems run **node build.js** followed by **node arena/server.js** and open http://127.0.0.1:4179/. See [Contest lab setup and examples](docs/CONTEST.md) for compilers, custom problems, four public contest formats and AI-generated edge cases. Run only trusted local programs. The standalone HTML covers the array workbench only.

## Array workbench

**Who tests the judge?** Find a faulty solution that a coding exercise accepts, then show a valid answer the same judge rejects. Review the smallest counterexample, repair the suite and measure whether the fix travels to fresh faults.

## Start in 30 seconds

Open **JudgeLens.html** from the release or **index.html** from the source folder in a modern desktop browser. The interactive app runs locally with no dependencies, account or server. Refresh clears your session.

1. Peak index already has four passing examples for a buggy candidate. Open **Skips the last entry**. On [0, 1] it returns index 0 instead of 1.
2. Open **Valid tie rejected**. Both indices satisfy [0, 0]. Exact comparison accepts only 0.
3. Choose **Preview repair**, then **Apply & rerun**. Three tests are added. The judge now accepts every legal maximum index.
4. Choose **Benchmark**, then **Inspect** on Duplicate budget. A new fault still survives the original repair. Reproduce it on [0, 0, 0].
5. Export the report or JSON evidence. The title dropdown opens the catalog and imports JSON suites. Select **Solutions → Edit code** to try your own trusted functions.

## Why this problem

[GeeksforGeeks describes checking corner cases and reviewing test quality](https://www.geeksforgeeks.org/jobs/geeksforgeeks-problem-setter). [OpenAI reported that overly strict tests could reject correct solutions in a targeted SWE-bench audit](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/). This independent project uses original exercises. No GFG submissions or OpenAI benchmark tasks were evaluated. No affiliation is implied.

## Results you can reproduce

| Fault group | Detected before | Detected after |
| --- | ---: | ---: |
| 200 used to design repairs | 120 | 200 |
| 100 reserved from repairs | 73 | 85 |

The 50 exercises use 39,000 exercise–input pairs per pass. Repair added 78 inputs across the suites and changed two checkers. The 15 remaining misses are available to inspect. These are seeded faults in small deterministic array tasks. Read [the measurement notes](docs/METHOD.md) before drawing conclusions.

## Source, tests and automation

Use Node.js 24 from the repository root. No npm installation is needed.

~~~sh
node --test
node cli.js verify
node cli.js audit data/baseline.json
node cli.js repair data/baseline.json > repaired.json
node cli.js check data/published.json
node browser-check.js
node build.js
node browser-check.js --bundle
~~~

The audit command reports findings. The check command exits unsuccessfully for remaining escapes, overly strict inputs or wording warnings. Repair emits a proposed JSON suite. Verify recomputes every benchmark row. Use node cli.js benchmark to deliberately refresh the snapshot. Use a UTF-8 shell for JSON redirection.

The browser test launches Edge on Windows or Google Chrome elsewhere with a new local profile under .browser. Set BROWSER_BIN to override. The GitHub workflow checks the published example on pushes and pull requests, writes the report to the job summary and uploads the offline build and results. To gate another catalog exercise, export **Current suite** and replace data/published.json.

## Optional AI review

The offline browser uses deterministic checks. Export a Codex review brief for manual review, or use the CLI adapter. The following command validates an included reviewer fixture locally. It reports metrics on stderr and writes the proposed suite on stdout.

~~~sh
node review.js data/baseline.json data/reviewer-example.json > proposed.json
~~~

For a live review, install and sign into the Codex CLI. Running the next command explicitly sends exercise text, both solvers, tests and checker to your configured Codex provider. It may consume plan usage. Use public material only. Set CODEX_BIN to the executable path if needed.

~~~sh
node review.js data/baseline.json --codex > proposed.json
node cli.js audit proposed.json
~~~

The adapter requests structured suggestions in an ephemeral read-only session and validates up to eight new inputs. It never installs a model-generated checker or executes code from the response. Inspect suggestions before merging. The score printed by review.js uses six faults, including the two reserved operators. The ordinary audit uses four unless expanded is true.

## Array workbench limits and trust

- Inputs are arrays of 1–4 integers in [−2, 2]. All solvers must return a safe integer. Two matching programs can share a misunderstanding.
- Custom JavaScript runs in a worker with a three-second deadline. **Use only your own trusted code.** A worker is not a secure execution service. Resource exhaustion and dishonest programs are outside scope. No private code belongs in public reports.
- JSON imports are data for built-in exercises. Custom code is included in evidence for human review only. The CLI cannot replay custom JavaScript from evidence.
- Wording checks are narrow heuristics. The output contract is executable and separate from free text. Review any edited statement manually.
- Tests apply to submitted examples and the finite search domain. Passing cannot establish general correctness, hidden platform behavior or fairness across real contests.

See [evidence](EVIDENCE.md), [feedback protocol](docs/PILOT.md) and [the demo script](docs/make_demo.py).


## Public edition

Run node online-build.js to create public-site/dist. Serve only that directory with static hosting. Never publish the local runner or forward its port. The public build contains no native execution endpoint, local file browser, Codex login or credentials. It disables the original custom JavaScript worker. The browser evaluates known task checkers and a fixed demo. It does not evaluate user-supplied source.

Run on Wandbox asks permission before sending source and standard input directly to an external compiler. Treat code and inputs as public. No login or permanent link is requested. Execution isolation, quotas, compiler availability and retention depend on Wandbox. This integration is not a security certification. For sensitive code, avoid that option. The local native runner still requires trusted programs.

Run node browser-check.js --public after building. This tests the local demo and a simulated compiler response, without transmitting code. The public edition does not provide authenticated AI calls. The local edition supports Codex.

### Public test assistant

Open [Contest lab](https://judgelens-contest-lab.happynylon65.chatgpt.site/) and choose **Find edge cases** on any of the four built-in tasks. Pick a proposed input, add it, then run the suite. The assistant operates locally without an account. Confirming remote execution sends the program and selected inputs to Wandbox.

The first pass searches problem-specific families for cases far from the current suite. After a remote run, it ranks proposals using a three-nearest-neighbor classifier trained on the latest pass/fail labels in the page. It rewards diversity and penalizes repeated fault families. This is a small heuristic model with no accuracy guarantee. Each proposed input passes through the problem validator. Custom tasks have no built-in oracle, so the assistant is disabled there.

Browsers advertising the LanguageModel API can also offer an optional on-device generative review. The browser may need to download a model. Model output is checked and staged for manual addition. This is distinct from the local Codex CLI integration. No personal Codex session or paid provider key is exposed to visitors.

To verify locally run node online-build.js then node browser-check.js --public. The separate node browser-check.js --live command runs the public samples and one proposed case per language on the production site, sending those public examples to Wandbox. It requires network access and is excluded from CI.

