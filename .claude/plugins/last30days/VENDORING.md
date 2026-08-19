# Vendoring notes

This is a vendored copy of the `last30days` Claude Code plugin, committed to the
repo so it survives ephemeral/remote containers and is available to every clone
without a network install.

- **Upstream:** https://github.com/mvanhorn/last30days-skill
- **Version:** 3.21.1
- **License:** MIT (see `LICENSE`)

## How it is wired up

`.claude/plugins/` is a local plugin marketplace:

- `.claude/plugins/.claude-plugin/marketplace.json` declares the marketplace
- `.claude/plugins/last30days/` is the plugin itself
- `.claude/settings.json` registers the marketplace via `${CLAUDE_PROJECT_DIR}`
  and enables the plugin, so a fresh clone picks it up with no manual steps

## What was trimmed, and why

Upstream is ~32 MB; the vendored runtime is ~2.7 MB. Removed content is
non-runtime only — nothing under `skills/last30days/scripts/` references it.
The exclusions follow upstream's own `.skillignore`:

- `skills/last30days/assets/` — demo images/audio (~14 MB)
- `media/` — marketing GIFs (~12 MB)
- `tests/`, `fixtures/`, `docs/`, translated READMEs, `CHANGELOG.md`
- `mcp/` — a separate Go tree; the plugin declares no MCP servers
- `.github/`, `.agents/`, `.codex-plugin/`, `.grok-plugin/`
- dev/eval scripts listed in upstream's `.skillignore`

Kept deliberately: `skills/last30days/scripts/lib/vendor/` (the bundled
X-search client — upstream excludes it from *scanning* but still installs it).

## Runtime requirements

- **Python 3.12+.** The entry point hard-guards on this and exits with an
  install hint on older interpreters.
- No third-party Python packages. `jieba` is imported under `try/except` and is
  optional (CJK segmentation only).

Reddit, Hacker News, Polymarket, and GitHub work with no configuration. X,
YouTube, TikTok, and Instagram need credentials via the plugin's setup wizard.

## Updating

Re-copy from upstream at the new tag, reapply the exclusions above, and bump
`version` in both `.claude-plugin/plugin.json` and
`../.claude-plugin/marketplace.json`.
