# agent-skill-scanner v0.1.0

First public release.

Static security scanner for AI agent skills and MCP server configs. Run it before you install a skill you didn't write.

## Highlights
- 22 rules: prompt injection, exfiltration, pipe-to-shell / eval-remote, destructive & privilege escalation, approval bypass, network / supply-chain, hard-coded secrets
- 0–100 risk score with SAFE / REVIEW / BLOCK verdict
- `--json` output and `--fail-on <severity>` CI gate
- Programmatic API (`import { scan } from 'agent-skill-scanner'`)
- Zero dependencies, Node >= 18, MIT

## Try it
```bash
npx agent-skill-scanner ./path-to-skill
npx agent-skill-scanner ./path-to-skill --fail-on high
```

## Known limits
- Static analysis only — it flags risky patterns, it does not prove a skill is safe.
- No SARIF output yet (issue #2), MCP config handling is folder-based (issue #3).

Contributions welcome — see good-first issues.
