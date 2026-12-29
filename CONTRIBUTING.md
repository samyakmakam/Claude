# Contributing

Thanks for helping make agent skills safer to install.

## Add a detection rule

1. Add the rule to `src/rules.js` (id, severity, category, pattern, message).
2. Add a test in `test/scanner.test.js` with a realistic malicious line.
3. Check the good example still passes: `npm test`.

Rules should favour precision over recall: a false positive on a legitimate
skill trains users to ignore the scanner.

## Report a missed pattern

Open an issue with the smallest snippet that should have been flagged
(redact any real secrets first).
