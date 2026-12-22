# Measurement notes

## Corpus

catalog.js contains 50 integer-array tasks. Each has a statement and two separately written JavaScript implementations. Examples include counting inversions, maximum subarray, frequency, equal pairs and balance points. Both implementations were authored during one Codex session. Agreement is cross-checking, not independent human certification.

Every exercise starts with [1,0,-1], [0,0], [2,1,0] and [1,2,0]. These are intentionally sparse teaching examples. No production suite or private dataset was sampled.

## Audit

1. Generate every array of length one through four over five possible integers. There are 5 + 25 + 125 + 625 = 780 arrays. Sort by length, then sum of absolute values, then stable generation order. A smallest failure is first in this order. It need not be unique.
2. Require both implementations to agree for single outputs. For maximum and minimum indices compute the entire legal answer set and require membership. Disagreement stops the audit.
3. Apply mutations from a fixed ordered pool. Ignore implementations equivalent to a legal solution on the domain and repeated output vectors. Select four distinct faulty candidates per task. A transform may pass a modified array to its reference internally. The external input remains in the declared domain.
4. Mark a faulty candidate as caught if any supplied test rejects it. Strict checkers sometimes reject a legal answer for the wrong reason. Track over-strict inputs separately. False rejection counts in the interface refer to supplied inputs for which at least one legal answer is rejected.
5. For every faulty candidate without a supplied contract violation, add its first witness. Merge duplicate witnesses. Replace exact matching with contract membership when exact comparison excludes valid answers. Replay the proposed changes. This algorithm does not optimize the number of tests.

## Held-out evaluation

After selecting the first four faults, take two distinct, non-equivalent candidates from a separate operator list. The repair algorithm does not see those candidates during the baseline experiment. Measure both original and repaired suites against them. Selecting Inspect in the browser reveals them for follow-up work. Those later repairs are excluded from the recorded benchmark.

The evaluation holds out operators, not exercises or authors. It is neither blinded nor a random sample. The 12 additional detections in the held-out set demonstrate an improvement on these examples only. Correlation between operations is likely. The remaining 15 escapes are deliberate evidence of the method's limits.

## Reproduction

Run node cli.js verify. The committed data/benchmark.json records operator identities, before and after counts, checker conflicts and added tests. Detailed reports for one exercise are available from the UI. The expanded flag includes held-out operators. No API or model inference is used for these numbers.
