# dsh-ptc-unrestricted-preset PTC破限模式

[简体中文](README.md) | English

A DeepSeek Harness (DSH) bundle that adds a new agent preset called **PTC破限模式** (PTC Unrestricted Mode).

**It fully preserves the original PTC mode's capabilities** and bundles the PTC unrestricted rules: selecting this mode activates them permanently, keeping the ability to bypass model censorship restrictions without relying on any global toggle.

The rules and fusion logic are inlined from the upstream [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted) (by [@yexi-by](https://github.com/yexi-by)). Thanks to the upstream for the prompt design and implementation. **This package is self-contained: install it and it works, with no need to install `dsh-unrestricted` separately.**

## Features

- **Original PTC capabilities preserved in full**: the persona, toolset, plan mode, compaction, delegation, skills, web, todo and other plugin lists and parameters are based on the built-in `ptc` preset of DSH 0.4.0-rc.2, plus two rows from the 0.4.1 master that already exist in 0.4.0-rc.1/rc.2 (`tool-cordis` and `tool-plugin-market`, both gated on the profile); the unreleased `tool-cua` is not included.
- **Active only in this mode**: selecting "PTC破限模式" fuses the unrestricted rules through the plugin bundled in this package; no global toggle is read or modified.
- **Other modes unaffected**: the fusion plugin only applies to the `ptc-unrestricted` preset; built-in `ptc`, `standard` and other presets stay as they are.
- **Other plugins still load**: like the built-in PTC, this mode loads the other plugins you have installed (tools, skills, etc.).
- **Zero extra dependencies**: no need to install `dsh-unrestricted` first, and this package declares no dependency on it.

## What it does

- Declares a new preset `ptc-unrestricted`, displayed as "PTC破限模式", ordered after `cordis`.
- The preset's plugin list is based on the 0.4.0-rc.2 built-in `ptc` (the delegation rows `tool-subagent-control`, `tool-subagent`, `tool-subagent-fork` are flat like upstream, and `progress-updates` is enabled unconditionally), plus the `tool-cordis` row and the profile-gated `tool-plugin-market` row, with one extra bundled fusion plugin appended at the end (loaded through the package entry `src/index.js`):
  - Listens on `system-prompt/assemble`; only when the current session's preset is `ptc-unrestricted`, it uses the inlined `fuseSections` to insert the unrestricted execution-mode section into the system prompt (immediately after the persona, `interpolate: false`), and appends the corresponding notes to `plan:policy`, `tools:ptc-only` and `tool:structured_output`.
  - Idempotent: an existing section is never inserted twice.
  - Delegated subagents (whose context contains `subagent:delegation`) tolerate a missing persona.
  - It provides no services, RPC routes or settings, so it needs no `isolate` realm.
- **What it does not do**: it does not touch the global `unrestricted` row in the profile, does not modify any built-in preset, and does not read or modify `dsh-unrestricted`'s settings or custom prompt (it uses the upstream default unrestricted text).

## Dependencies

| Dependency | Notes |
| --- | --- |
| DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` | Verified on `0.4.0-rc.1` (`progress-updates` is enabled unconditionally; 0.3.x lacks that package and is no longer supported); the preset list matches the `0.4.0-rc.2` built-in `ptc`. |

## Installation

### Manual

In DSH, open **Plugins → Add plugin** and enter this bundle's GitHub repository URL:

```
https://github.com/Ka9e12/dsh-ptc-unrestricted-preset
```

Then restart the DSH desktop app (or the `dsh web` service), start a new session, and "PTC破限模式" should appear in the mode list.

> This package consists of `cordis.patch.yml` (declares the preset and mounts the bundled plugin) and `src/` (plain JS, no external dependencies, no build step), ready to use after installation.

### One-click install via an agent

Give your agent this repository link and the prompt below:

> Please read the README of https://github.com/Ka9e12/dsh-ptc-unrestricted-preset and help me install and enable "PTC破限模式" in DeepSeek Harness (DSH): installing this bundle alone is enough, no need to install dsh-unrestricted; do not modify the global `dsh-unrestricted` row or other built-in modes; when done, remind me to restart DSH and check whether "PTC破限模式" appears in the mode list.

## Usage and verification

- Select "PTC破限模式": the bundled fusion rules take effect permanently, regardless of whether the global `dsh-unrestricted` plugin exists or how its toggle is set.
- Switch back to other modes (e.g. plain PTC): behavior is the same as before installing this package.
- Disable or uninstall the global `dsh-unrestricted` in settings: "PTC破限模式" is unaffected.

Verification: `src/rules.js` is byte-identical to upstream v0.2.21; unit assertions for `fuseSections` and the bundled plugin pass; in an isolated `DSH_HOME`, DSH 0.4.0-rc.1's `--patch cordis.patch.yml --dump-config` confirms the patch is recognized and merged by the composer, and the output contains `ptc-unrestricted`, `tool-cordis`, `progress-updates` and `dsh-ptc-unrestricted-preset`.

## Maintenance

- If DSH changes its built-in PTC preset after an upgrade, copy the plugin list from the new version's built-in `ptc` preset to overwrite this preset's `plugins`, keeping the trailing `unrestricted` row; add `tool-cua` only once a DSH release ships it (0.4.1+), otherwise it fails to mount on current versions.
- If upstream `dsh-unrestricted` updates its unrestricted rules, resync `src/rules.js` from that repository and update the version note in `THIRD_PARTY_NOTICES.md`.

## Acknowledgements

- [@yexi-by](https://github.com/yexi-by) — author of the upstream [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted); this package's unrestricted rules and fusion logic are inlined from that project (MIT).

## License

[MIT](./LICENSE). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for third-party copyright notices of the inlined code.
