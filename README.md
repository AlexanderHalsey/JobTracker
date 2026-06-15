# Job Tracker

Personal job search tracker built with Next.js and SQLite. Tracks applications and companies, with optional AI features for automated search and cover letter generation — powered by shell commands you configure yourself.

## Setup

1. Clone the repo and install dependencies:

   ```sh
   npm install
   ```

2. Copy the example env file:

   ```sh
   cp .env.example .env
   ```

3. Run migrations and seed demo data:

   ```sh
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Start the dev server:

   ```sh
   npm run dev
   ```

Open <http://localhost:3000>.

## The action system

Optional AI features are shell commands you register in the Settings tab. Point a named slot at any executable and the app spawns it, streams stdout live to the UI, and reads the result from the final line:

```text
__RESULT__{"name":"<action>", ...}
```

That sentinel is the only contract the app imposes — the command can be anything. UI affordances for each action (nav links, buttons) appear only once the slot is configured.

| Action | What it does | Contract |
| --- | --- | --- |
| `search` | Runs a search pipeline; saves a report of listings to the DB, available to review and apply on the `/search` page | [docs/search-agent.md](docs/search-agent.md) |
| `coverLetter` | Cover letter generation on the application form | [docs/cover-letter-agent.md](docs/cover-letter-agent.md) |

## PWA

The app ships a web manifest. In Safari, open the Share menu → Add to Dock; in Chrome, use the address bar menu → Install as App. Either gives you a standalone window with no browser chrome.

## License

MIT © 2026 Alexander Halsey

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
