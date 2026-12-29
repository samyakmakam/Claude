# npm publish checklist (maintainer)

Name `agent-skill-scanner` appeared available on npm when checked (registry 404) — re-check before publishing; availability is not reserved.

1. Create/log in to npm account (maintainer's own), enable 2FA.
2. `npm login`
3. In repo root: `npm test` — all tests pass.
4. `npm pack --dry-run` — confirm tarball contains only src/, examples/, README.md, LICENSE (no secrets, no .env).
5. Confirm package.json version, description, keywords, repository, homepage, bugs.
6. `npm publish --access public`
7. Verify: `npx agent-skill-scanner@0.1.0 --help` from a clean folder.
8. Tag the release on GitHub (v0.1.0) and paste RELEASE-NOTES-v0.1.0.md.
9. Set repo description + topics on GitHub (see REPO-SETTINGS.md) — API tool here cannot.
10. Announce honestly: what it does, limits, good-first issues. No bought stars/downloads.

Downloads only count toward any program threshold if real users install it — do not self-download to inflate.
