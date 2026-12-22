# JudgeLens

Who tests the judge? Before publishing a coding exercise, find solutions that pass by mistake and valid answers that a strict checker rejects.

## Design commitments

1. A reproducible, finite input domain. Compare two independently written implementations and stop on contradictory evidence.
2. Seed known faults. Measure which ones escape the supplied tests. Return the first counterexample in a documented simplicity order.
3. Separate a broken checker from missing tests. Preview a repair, rerun it, and export the evidence.
4. Package a runnable browser workbench, machine-readable data, a CLI and a pull-request check. No hosted secrets or learner data.
