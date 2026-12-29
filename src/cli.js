#!/usr/bin/env node
import { scanPath, shouldFail } from './scanner.js';

const HELP = `agent-skill-scanner — static security scanner for AI agent skills & MCP configs

Usage:
  agent-skill-scanner <path> [--json] [--fail-on <low|medium|high|critical>]

Examples:
  npx agent-skill-scanner ./my-skill
  npx agent-skill-scanner .mcp.json --json
  npx agent-skill-scanner ./skills --fail-on high   # CI gate

Exit codes: 0 = pass, 1 = findings at/above --fail-on, 2 = usage error.
Static analysis only: nothing is executed, no network calls are made.`;

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(args.length ? 0 : 2);
}
const target = args.find((a) => !a.startsWith('--'));
const json = args.includes('--json');
const failIdx = args.indexOf('--fail-on');
const failOn = failIdx >= 0 ? args[failIdx + 1] : null;
if (!target || (failIdx >= 0 && !failOn)) {
  console.error(HELP);
  process.exit(2);
}

let report;
try {
  report = scanPath(target);
} catch (err) {
  console.error(`error: cannot scan ${target}: ${err.message}`);
  process.exit(2);
}

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const icon = { SAFE: 'SAFE  ', REVIEW: 'REVIEW', BLOCK: 'BLOCK ' }[report.verdict];
  console.log(`\n[${icon}] risk ${report.score}/100 · ${report.filesScanned} file(s) · ${report.findings.length} finding(s)\n`);
  for (const f of report.findings) {
    console.log(`  ${f.severity.toUpperCase().padEnd(8)} ${f.file}:${f.line}  ${f.message}`);
    console.log(`           ${f.excerpt}`);
  }
  if (!report.findings.length) console.log('  No known malicious patterns found. Still read the skill before installing.');
  console.log('');
}

try {
  process.exit(shouldFail(report.findings, failOn) ? 1 : 0);
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(2);
}
