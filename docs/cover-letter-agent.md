# Cover Letter Agent

A cover letter agent is a Claude instance that drafts (or revises) a cover letter and emits a structured result the app can accept. The only constraint the app imposes is the output format and the env var inputs — everything else is up to you.

---

## The contract

The agent's final stdout line must be:

```
__RESULT__{"name":"coverLetter","text":"..."}
```

Where `text` is the complete letter body as a valid JSON string (newlines escaped as `\n`, double quotes escaped as `\"`). Nothing after it.

The action runner reads stdout line by line, intercepts the sentinel, and delivers the result to the client. The rest of the output streams to the UI as normal.

---

## Env var inputs

The app passes job context to the child process as environment variables. All are optional strings.

| Variable              | First run | Re-run                                |
| --------------------- | --------- | ------------------------------------- |
| `JOB_TITLE`           | ✓         | ✓                                     |
| `COMPANY_NAME`        | ✓         | ✓                                     |
| `COMPANY_CATEGORY`    | ✓         | ✓                                     |
| `COMPANY_DESCRIPTION` | ✓         | ✓                                     |
| `COMPANY_VALUES`      | ✓         | ✓                                     |
| `LISTING_URL`         | ✓         | ✓                                     |
| `SENIORITY`           | ✓         | ✓                                     |
| `TECH_STACK`          | ✓         | ✓                                     |
| `REMOTE_POLICY`       | ✓         | ✓                                     |
| `CONTRACT`            | ✓         | ✓                                     |
| `SALARY`              | ✓         | ✓                                     |
| `TECH_FIT`            | ✓         | ✓                                     |
| `VALUES_FIT`          | ✓         | ✓                                     |
| `CURRENT_LETTER`      | —         | ✓ (last accepted or generated letter) |
| `FEEDBACK`            | —         | ✓ (user's feedback text)              |

On a re-run, `CURRENT_LETTER` contains the letter from the previous result. The agent should revise it based on `FEEDBACK` rather than starting fresh.

---

## Runner

The `command` field in the action table is a shell command the OS can execute from the project root. The action runner sets the env vars above before invoking it. Beyond that, the implementation is entirely up to you.

A typical runner script will:

1. Build a system prompt from a static agent prompt file and your personal files (CV, tones guide) — concatenated at runtime so the agent has full context without them being in the repo.
2. Pass the job context env vars into the agent via a user message or as additional system prompt sections.
3. Invoke `claude` (or another CLI) and stream its output to stdout.
4. The agent emits the `__RESULT__` sentinel as its final line — the runner does not need to do anything special with it; the action runner intercepts it.

---

## Agent prompt skeleton

The system prompt file is self-contained — it tells the agent who to write for, what tone guide to use, and the output contract. A minimal skeleton:

```markdown
# Cover Letter Agent

You generate cover letters for [NAME], a [ROLE] developer.

## Profile

- **Name:** [NAME]
- **Role:** [e.g. Fullstack developer, 3+ years]
- **Stack:** [primary technologies]
- **Contact:** [email, phone, site]
- **Language:** [default language for letters — English / French / etc.]
- **Background:** [1–2 sentences on relevant experience and positioning]

## Steps

1. Read the CV from the path in the user message.
2. Read the tones guide from the path in the user message.
3. If a listing URL was provided, attempt a WebFetch. Note what you found.
4. Determine tone: read the company type and values fit from the listing/context,
   then select the closest tone profile from the guide.
5. **On a re-run** (CURRENT_LETTER present in user message): revise the current
   letter based on the feedback. Preserve what's working; change only what the
   feedback targets.
6. **On a first run**: draft a new letter.

## Letter format

4 paragraphs maximum:

1. Who you are and why you're writing
2. Relevant experience and stack match — specific, cite projects or technologies
3. Gap acknowledgement if there is a real one — honest, not apologetic
4. What specifically draws you to this role or company — must be genuine, not generic

Sign off with [NAME]'s contact block.

## Output

Do NOT output the letter as prose — the letter body must appear exclusively in the result sentinel. Any text before the sentinel should be reasoning notes only (tone choice, gap analysis).

Emit the result as your absolute final line:
```

**RESULT**{"name":"coverLetter","text":"<LETTER>"}

```

Replace `<LETTER>` with the letter body encoded as a JSON string (newlines → `\n`, `"` → `\"`).
The entire JSON object must be on a single line. Nothing after it.
```

---

## Iterative re-run pattern

The sheet stays open across multiple runs. Each re-run receives:

- `CURRENT_LETTER` — the last result accepted or generated (the user can edit it in the textarea before accepting)
- `FEEDBACK` — the user's free-text note in the sheet

The agent should treat a re-run as revision, not a fresh draft. Preserving structure and voice while addressing the specific feedback makes re-runs useful.

On a first run `CURRENT_LETTER` and `FEEDBACK` are both absent — the agent starts from scratch using only the job context.
