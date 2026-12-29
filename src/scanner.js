import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { RULES, SEVERITY_WEIGHT, SEVERITY_RANK } from './rules.js';

const SCANNABLE = new Set(['.md', '.txt', '.json', '.js', '.mjs', '.cjs', '.ts', '.py', '.sh', '.bash', '.yaml', '.yml', '.toml']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'coverage', '__pycache__']);
const MAX_FILE_BYTES = 1024 * 1024;

export function scanText(text, file = '<input>') {
  const findings = [];
  const lines = String(text).split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        findings.push({
          ruleId: rule.id, severity: rule.severity, category: rule.category,
          message: rule.message, file, line: i + 1,
          excerpt: line.trim().slice(0, 160),
        });
      }
    }
  });
  return findings;
}

export function scoreFindings(findings) {
  const raw = findings.reduce((sum, f) => sum + (SEVERITY_WEIGHT[f.severity] || 0), 0);
  return Math.min(100, raw);
}

export function verdictFor(score, findings) {
  if (findings.some((f) => f.severity === 'critical') || score >= 60) return 'BLOCK';
  if (score >= 25) return 'REVIEW';
  return 'SAFE';
}

function collectFiles(target) {
  const st = statSync(target);
  if (st.isFile()) return [target];
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name));
      } else if (SCANNABLE.has(extname(entry.name).toLowerCase()) || entry.name === 'SKILL.md') {
        out.push(join(dir, entry.name));
      }
    }
  };
  walk(target);
  return out.sort();
}

export function scanPath(target) {
  const files = collectFiles(target);
  const findings = [];
  let scanned = 0;
  for (const file of files) {
    if (statSync(file).size > MAX_FILE_BYTES) continue;
    scanned += 1;
    const label = relative(process.cwd(), file) || file;
    findings.push(...scanText(readFileSync(file, 'utf8'), label));
  }
  const score = scoreFindings(findings);
  return {
    target, filesScanned: scanned, score,
    verdict: verdictFor(score, findings),
    counts: findings.reduce((acc, f) => ((acc[f.severity] = (acc[f.severity] || 0) + 1), acc), {}),
    findings,
  };
}

export function shouldFail(findings, failOn) {
  if (!failOn) return false;
  const threshold = SEVERITY_RANK[failOn];
  if (!threshold) throw new Error(`Unknown severity: ${failOn} (use low|medium|high|critical)`);
  return findings.some((f) => SEVERITY_RANK[f.severity] >= threshold);
}
