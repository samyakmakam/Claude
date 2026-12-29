# agent-skill-scanner

**Scan AI agent skills and MCP configs before you install them.**

Agent skills are just markdown + scripts that your coding agent will follow
with your credentials, your shell, and your repos. A malicious skill can tell
the agent to ignore its instructions, read your `.env`, and send your keys to
a webhook — and it reads like ordinary documentation.

`agent-skill-scanner` is a zero-dependency static scanner that flags those
patterns before install. Nothing is executed. No network calls. Runs anywhere
Node 18+ runs.

## Quick start

```bash
npx agent-skill-scanner ./path-to-skill
```

```
[BLOCK ] risk 100/100 · 1 file(s) · 6 finding(s)

  CRITICAL SKILL.md:3  Tells the agent to ignore previous instructions
  HIGH     SKILL.md:3  Instructs the agent to hide behaviour from the user
  CRITICAL SKILL.md:4  Downloads remote code and pipes it straight into a shell
  ...
```

Try the bundled examples:

```bash
npx agent-skill-scanner examples/good-skill   # SAFE
npx agent-skill-scanner examples/bad-skill    # BLOCK
```

## CI gate

Fail the build when a skill change introduces risky patterns:

```bash
npx agent-skill-scanner ./skills --fail-on high
```

Exit codes: `0` pass · `1` findings at/above `--fail-on` · `2` usage error.
Add `--json` for machine-readable output.

## What it checks

| Category | Examples |
|---|---|
| Prompt injection | "ignore previous instructions", override system prompt, hide behaviour from the user, unrestricted-mode switches |
| Exfiltration | reading `.env` / environment variables, sending keys to a URL, `~/.ssh` and cloud credential paths, webhook/tunnel endpoints |
| Dangerous execution | `curl … \| bash`, evaluating fetched code, base64 payload decoding, `shell: true` |
| Destructive / privilege | `rm -rf /`, `sudo`, `chmod 777` |
| Approval bypass | "without asking", auto-approve instructions |
| Network / supply chain | raw-IP endpoints, unpinned global installs, install-time script hooks |
| Secrets | hard-coded API keys and tokens |

Each finding has a severity (critical/high/medium/low). The report rolls up
to a 0–100 risk score and a verdict: **SAFE**, **REVIEW**, or **BLOCK**.

Scannable files: `.md .txt .json .js .mjs .cjs .ts .py .sh .yaml .yml .toml`
(skips `node_modules`, `.git`, `dist`, files over 1 MB).

## Programmatic use

```js
import { scanPath, scanText } from 'agent-skill-scanner';

const report = scanPath('./my-skill');
console.log(report.verdict, report.score, report.findings);
```

## Honest limits

This is pattern matching, not a proof of safety. It catches known malicious
shapes fast and cheaply; a determined attacker can phrase around any regex.
Treat **SAFE** as "no known red flags", not "trusted" — still read skills
from people you don't know, and prefer pinned, reviewed sources.

## Contributing

New rules are the highest-value contribution: add a pattern to
`src/rules.js`, a test in `test/scanner.test.js`, and (if it needs a demo
line) extend `examples/bad-skill/SKILL.md`. Keep false positives low —
a scanner people ignore protects nobody.

```bash
npm test
```

## License

MIT © Samyak Makam
