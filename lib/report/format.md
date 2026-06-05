# Report Format

Reports must be a YAML frontmatter block followed by a prose narrative. The
frontmatter carries all structured data; the body is free-form markdown for
display in the UI.

## Frontmatter schema

```yaml
---
date: YYYY-MM-DD          # required — the date of the search run
listings_found: <int>     # total raw listings reviewed
entries:
  - company: <string>     # required
    role: <string>        # required
    location: <string>    # optional — e.g. "London" or "Remote"
    remote_policy: <string>  # optional — e.g. "Hybrid", "Remote", "On-site"
    contract: <string>    # optional — e.g. "Permanent", "Contract"
    listing_url: <string> # optional — direct URL to the job listing
    job_board: <string>       # optional — host platform the listing lives on, derived from
    website: <string>        # optional — company website
    size: <string>           # optional — company size/scale
    category: <string>       # optional — sector/what the company does
    stack: [<string>, ...]   # optional — tech stack / key requirements as posted
    description: <string>    # optional — 1–3 sentence summary of the role and day-to-day
    seniority: <string>      # optional — e.g. "junior", "mid", "senior"
    salary: <string>         # optional — as posted, e.g. "€31–36k + 13th month"
    tech_fit: <string>       # optional — rating: "high", "medium", "low"
    values_fit: <string>     # optional — rating: "high", "medium", "low"
    values_notes: <string>   # optional — one sentence on mission/values fit
    notes: <string>          # optional — per-entry analytical deep-dive (markdown):
    standout: <bool>         # optional — true to flag a role to prioritise
---
```

## Prose body

Everything after the closing `---` is the **run-level** narrative — search
strategy notes, patterns observed, boards searched, dismissed listings, and
any context that belongs to the run rather than a single entry. Write it as
markdown; it is rendered as-is in the UI.

Per-entry analysis does **not** go here. The judgment about a single
role — why it fits, the tradeoffs, caveats — lives in that entry's `notes`
field so the UI can render it alongside the entry's structured data.
`tech_fit`/`values_fit` are the discrete ratings; `notes` is the reasoning.

## Full example

```markdown
---
date: 2026-05-28
listings_found: 62
entries:
  - company: Acme Corp
    role: Senior Engineer
    location: London
    remote_policy: Hybrid
    contract: Permanent
    listing_url: https://boards.greenhouse.io/acme/jobs/123
    seniority: senior
    salary: £70–85k
    tech_fit: high
    values_fit: high
    values_notes: B Corp, mission-driven, strong eng blog
    standout: true
    notes: >-
      **Tech fit — high.** React/Node maps directly to current experience;
      they use Postgres, which is your backend strength. **Tradeoff:** senior
      title may imply lead scope — confirm IC track exists. Strong eng blog
      signals real depth.
  - company: Beta Ltd
    role: Full Stack Developer
    location: Remote
    remote_policy: Remote
    listing_url: https://beta.io/jobs/456
    seniority: mid
    tech_fit: medium
    values_fit: low
    notes: >-
      Next.js + Python — the frontend is a clean fit, the Python backend is
      the gap to flag. No strong mission angle.
---

## Summary

Focused on fintech and climate-adjacent companies today. LinkedIn and Otta
surfaced the most relevant listings. Wellfound was quieter than usual.

## Dismissed

| Company | Role | Reason |
| --- | --- | --- |
| Gamma Inc | Backend Engineer | Location mismatch — on-site Berlin |
```
