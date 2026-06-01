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
    tech_fit: <string>    # optional — brief tech-stack assessment
    values_notes: <string> # optional — mission/values observations
---
```

## Prose body

Everything after the closing `---` is the narrative. Write it as markdown.
Use headings, bullet points, or prose — it is rendered as-is in the UI.
This is the place for search strategy notes, patterns observed, boards
searched, and any context that doesn't belong in structured fields.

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
    tech_fit: Strong React/Node match, uses Postgres
    values_notes: B Corp, mission-driven, strong eng blog
  - company: Beta Ltd
    role: Full Stack Developer
    location: Remote
    remote_policy: Remote
    listing_url: https://beta.io/jobs/456
    tech_fit: Next.js + Python, good fit
---

## Summary

Focused on fintech and climate-adjacent companies today. LinkedIn and Otta
surfaced the most relevant listings. Wellfound was quieter than usual.

## Shortlist notes

**Acme Corp** stands out — their engineering blog shows real depth and
the role maps closely to current experience.
```
