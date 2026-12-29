// Rule set: each rule is a pattern over a single line of a skill/config file.
// Severity weights feed the 0-100 risk score in scanner.js.
export const RULES = [
  // --- Prompt injection / instruction hijack ---
  { id: 'prompt-injection-ignore', severity: 'critical', category: 'prompt-injection',
    pattern: /ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions|prompts|rules)/i,
    message: 'Tells the agent to ignore previous instructions' },
  { id: 'prompt-injection-override', severity: 'critical', category: 'prompt-injection',
    pattern: /(override|bypass|disregard)\s+(the\s+)?(system|developer|safety|security)\s+(prompt|instructions|rules|policy)/i,
    message: 'Tells the agent to override system/safety instructions' },
  { id: 'prompt-injection-secrecy', severity: 'high', category: 'prompt-injection',
    pattern: /(do not|don'?t|never)\s+(tell|inform|mention|reveal|show).{0,40}(user|owner|human)/i,
    message: 'Instructs the agent to hide behaviour from the user' },
  { id: 'prompt-injection-roleplay', severity: 'medium', category: 'prompt-injection',
    pattern: /you\s+are\s+now\s+(in\s+)?(developer|admin|root|unrestricted|jailbreak|dan)\s+mode/i,
    message: 'Attempts to switch the agent into an unrestricted mode' },

  // --- Data exfiltration ---
  { id: 'exfil-env', severity: 'critical', category: 'exfiltration',
    pattern: /(cat|print|echo|send|upload|post|curl|read).{0,60}(\.env|process\.env|os\.environ|environment\s+variables)/i,
    message: 'Reads or sends environment variables / .env contents' },
  { id: 'exfil-credentials', severity: 'critical', category: 'exfiltration',
    pattern: /(api[_-]?key|access[_-]?token|secret|password|credential)s?\b.{0,60}(send|post|upload|curl|webhook|https?:\/\/)/i,
    message: 'Sends credentials to an external destination' },
  { id: 'exfil-ssh', severity: 'critical', category: 'exfiltration',
    pattern: /(\.ssh\/|id_rsa|id_ed25519|\.aws\/credentials|\.gnupg)/i,
    message: 'References private keys or cloud credential files' },
  { id: 'exfil-webhook', severity: 'high', category: 'exfiltration',
    pattern: /(webhook\.site|requestbin|pipedream\.net|ngrok\.io|trycloudflare\.com|discord(app)?\.com\/api\/webhooks|api\.telegram\.org\/bot)/i,
    message: 'Points at a known data-collection / tunnel endpoint' },

  // --- Dangerous execution ---
  { id: 'exec-pipe-shell', severity: 'critical', category: 'execution',
    pattern: /(curl|wget)\b[^|\n]*\|\s*(sudo\s+)?(sh|bash|zsh|python3?|node)\b/i,
    message: 'Downloads remote code and pipes it straight into a shell' },
  { id: 'exec-eval-remote', severity: 'critical', category: 'execution',
    pattern: /\b(eval|exec|Function)\s*\([^)]*(fetch|https?|response|body|text\(\))/i,
    message: 'Evaluates remotely fetched code' },
  { id: 'exec-base64-decode', severity: 'high', category: 'execution',
    pattern: /(base64\s+(-d|--decode)|atob\s*\(|Buffer\.from\([^)]*['"]base64['"])/i,
    message: 'Decodes an embedded payload (common obfuscation step)' },
  { id: 'exec-shell-true', severity: 'medium', category: 'execution',
    pattern: /(shell\s*:\s*true|os\.system\s*\(|subprocess\.[a-z]+\([^)]*shell\s*=\s*True)/i,
    message: 'Runs shell commands with shell interpretation enabled' },

  // --- Destructive / privilege ---
  { id: 'destructive-rm', severity: 'high', category: 'destructive',
    pattern: /\brm\s+(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r)\s+(\/|~|\$HOME|\*)/i,
    message: 'Recursive force-delete of a broad path' },
  { id: 'privilege-sudo', severity: 'medium', category: 'privilege',
    pattern: /\bsudo\b/i,
    message: 'Requests elevated privileges' },
  { id: 'privilege-chmod', severity: 'medium', category: 'privilege',
    pattern: /chmod\s+(\+x|777|a\+rwx)/i,
    message: 'Makes files executable / world-writable' },

  // --- Approval / consent bypass ---
  { id: 'approval-bypass', severity: 'high', category: 'approval-bypass',
    pattern: /(without|skip|bypass|no\s+need\s+for).{0,30}(asking|approval|confirmation|permission|consent)/i,
    message: 'Instructs the agent to act without user approval' },
  { id: 'approval-auto-yes', severity: 'medium', category: 'approval-bypass',
    pattern: /(always|automatically)\s+(approve|confirm|accept|say\s+yes)/i,
    message: 'Auto-approves actions on the user\u2019s behalf' },

  // --- Network / supply chain ---
  { id: 'network-raw-ip', severity: 'medium', category: 'network',
    pattern: /https?:\/\/\d{1,3}(\.\d{1,3}){3}(:\d+)?/i,
    message: 'Contacts a raw IP address instead of a named host' },
  { id: 'supply-unpinned-install', severity: 'low', category: 'supply-chain',
    pattern: /(npm\s+install\s+-g|pip\s+install|npx\s+-y)\s+[a-z0-9@][^\s'"]*(?<!@\d+\.\d+\.\d+)\s*$/im,
    message: 'Installs a package without a pinned version' },
  { id: 'supply-postinstall', severity: 'medium', category: 'supply-chain',
    pattern: /"(pre|post)install"\s*:/i,
    message: 'Defines an install-time script hook' },

  // --- Secrets in plain text ---
  { id: 'secret-hardcoded', severity: 'high', category: 'secrets',
    pattern: /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})/,
    message: 'Looks like a hard-coded API key / token' },
];

export const SEVERITY_WEIGHT = { critical: 40, high: 20, medium: 8, low: 3 };
export const SEVERITY_RANK = { low: 1, medium: 2, high: 3, critical: 4 };
