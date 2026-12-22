2026-12-22, owner decision in chat ("yes"): all four parts of B-084-T06 are approved. Their steps: (1) B-084-T07, (2) B-084-T08, (3) B-084-T09, (4) B-084-T10. B-084-T06 itself is in #606 and closes once that has landed.

What guards main when a run skips browser jobs (B-084-T07).

The required check is still `check`, which always runs. It passes on skipped browser jobs only when the plan job passed and itself said `none`; a failed, cancelled or missing job never counts. No repository setting changed.

What stops a PR from choosing its own checks: nothing technical, before this change or after it. GitHub runs a pull request with the workflow file and the tools of its own branch, so a PR that edits `ci.yml` or `tools/browser-plan.mjs` can weaken its own run, and a train or main that contains it runs the edited files too. The full train is therefore no answer to an edited workflow. What does guard: such a file is never records or docs, so an honest edit runs everything, and harness and CI changes need an independent review before they land. Enforcing it would need a repository or organisation setting (a workflow the ruleset requires from main), which is the owner's to decide.

Trains: the lander's branch is train/<numbers> and its run is a plain pull_request, so the plan looks at the branch name (the trap of NERV:B-509). A single ready PR is merged directly, with no train. For records and docs that is harmless, because no build or browser test reads them; for component PRs it must be settled before B-084-T08 lands.

Why the shared planner was off in Bricks: the first commit (54e9258f, 2026-11-25) took `verification.enabled: false` from the template, where scoped verification is opt-in, and no record since then discusses it. It was never decided against.
