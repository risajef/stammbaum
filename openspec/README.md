# OpenSpec

This directory is the durable record of product behavior and planned changes.

- `config.yaml` sets the default schema and project rules.
- `project.md` holds the short project context that agents need.
- `specs/` contains the current behavior specifications.
- `changes/` contains active proposals and their artifacts.
- `changes/archive/` contains completed changes.

Install the official CLI when needed, then refresh tool integrations with:

```bash
openspec init --tools claude,codex,github-copilot --profile core
openspec update
```

Do not replace a behavior decision with a chat-only note. Keep the relevant proposal and specs close to the code.

## Generate family statistics

In the app, **Statistik** next to **Exportieren** opens the report in a new browser tab. The app builds the report locally from the current filtered view, including unsaved edits. The report counts relationships whose two endpoints are in that view. Click **Statistik** again after changing the view or editing the tree to open a fresh report.

Run the generator from the repository root after installing dependencies with `npm ci`. When running in WSL, use Linux paths such as `/home/wer/Code/…` for files shown under `\\wsl.localhost\Ubuntu` in Windows Explorer.

```bash
node scripts/generate-family-statistics.mjs "/path/to/family-tree.yaml" \
  --output "/path/to/family-statistics.html"
```

Replace both paths with your own, then open the generated HTML in a browser. The report shows age at death, age at marriage, the number of shared children per marriage, marriage duration, marriages per person, likely reasons marriages ended, the 20 most common first and last names and places of origin, birth intervals for children of the same parents, and time between a spouse's death and remarriage in one-year intervals. The six age, child-count, and time distributions also show their mean and median. The age-at-death chart additionally shows a second summary that excludes deaths before age ten.

If you omit `--output`, the script writes `familien-statistik.html` in the current directory. Use an output path alongside your source YAML to keep a private report outside this repository.
