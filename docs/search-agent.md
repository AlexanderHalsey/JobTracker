# Search Agent

A search agent is a Claude instance that runs a job search pipeline and emits a structured result the app can save. The only constraint the app imposes is the output format — everything else is up to you.

---

## The contract

The agent's final line of output must be:

```
__RESULT__{"name":"search","report":{...}}
```

Nothing after it. The action runner reads stdout line by line, intercepts the sentinel, and saves the result. The rest of the output streams to the UI as normal.

For the shape of `report` and its entries, see [`lib/report/format.md`](../lib/report/format.md).

---

## Runner

The `command` field in the action table is a shell command the OS can execute. The action runner invokes it from the project root. Beyond that, the implementation is entirely up to you.

---

## Agent prompt

The system prompt file is self-contained — it tells the agent everything it needs: who it's searching for, what sources to use, how to evaluate listings, and the output contract. A minimal skeleton:

```markdown
# Daily Job Search Agent

You are a job search agent running an automated search for [NAME]. Find relevant listings,
evaluate each, and emit a structured result.

## Profile

- **Role:** [e.g. Fullstack developer, 3+ years]
- **Stack:** [primary stack]
- **Location:** [city / region]. Cannot relocate.
- **Hard no-go sectors:** [list — agent dismisses these without surfacing]
- **Ranking signals:** [values, mission areas — used to surface and flag, not to exclude]

## Location rules

[Define precisely what counts as acceptable: in-person radius, remote scope, timezone
constraints, contractor vs employee. This is the hardest filter — be explicit.]

## Sources

[List each source, how to query it, and any known quirks.]

## Evaluation

Score each listing on tech fit (high / medium / low) and values fit (high / medium / low).
Shortlist anything that passes the location filter and meets the minimum tech fit bar.
Surface everything that passes — let [NAME] make the final call on values.

Define valid dismissal reasons explicitly. Anything not on the list gets surfaced with the
gap flagged, not silently dropped.

## Output

Your final line must be:

**RESULT**{"name":"search","report":{"date":"...","listings_found":N,"entries":[...]}}

One line, no line break inside the JSON, nothing after it.
```

---

## Recommended workflow

The following patterns are not required by the app. They are a workflow that scales well when the agent runs regularly.

### Deduplication — seen-jobs.md

The agent maintains a flat markdown table of every listing it has evaluated. At the start of each run it greps this file by URL and by `(company, role)` to skip anything already seen. At the end it appends new rows.

The agent greps — it does not read the file into context. Grep is a filesystem operation; token cost is zero and speed does not degrade as the file grows.

Statuses: `pending` (shortlisted, not yet acted on), `applied`, `passed` (dismissed), `expired` (404 / no longer available).

If the file grows large over time: move `passed` and `expired` entries older than 90 days to a `seen-jobs-archive.md`. The agent does not need to grep the archive — old dismissed listings are dead. `applied` and `pending` entries never move.

### Run state — search-status.md

A second file the agent reads and updates each run. Useful for:

- A `run_index: N` counter — drives source rotation and query variation. Use the run counter rather than calendar dates; runs are rarely exactly daily and calendar-based rotation drifts.
- Running notes on API health, yield trends, active limitations — prose, not structured data.
- A yield tracking table (one row per source per run) — append-only.

### API zero results

A zero-result response from a broad API query is almost always a cache artefact, not a genuine empty market. Always re-run with a varied query before recording it as a real zero. Put this rule explicitly in the agent prompt.

### Filter before read

Some APIs return full job descriptions in every record of the listing feed — at 100 records per page this burns tokens fast. Instruct the agent to filter on cheap structured fields first (location, tags, contract type, seen-status) and only read descriptions for listings that survive to candidate stage.
