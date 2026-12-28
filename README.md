<h1 align="center">dsh-width-tiers</h1>

<p align="center">Chat content-width tiers for the DeepSeek Harness Web GUI.</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh.md">中文</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-width-tiers"><img alt="npm" src="https://img.shields.io/npm/v/dsh-width-tiers?style=flat-square"></a>
  <a href="https://github.com/aaronlei/dsh-width-tiers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/aaronlei/dsh-width-tiers?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-yellow?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/dsh-width-tiers"><img alt="Node version" src="https://img.shields.io/node/v/dsh-width-tiers?style=flat-square"></a>
  <a href="#compatibility"><img alt="DSH 0.2.x / 0.3.x / 0.4.x" src="https://img.shields.io/badge/DSH-0.2.x%20%7C%200.3.x%20%7C%200.4.x-blue?style=flat-square"></a>
</p>

## Tiers

| Tier | Content width | Sidebar |
| --- | --- | --- |
| Standard 标准 | App default: `max(680px, min(column × 0.64, 880px))` | unchanged |
| Medium 中等 | 1120px | unchanged |
| Wide 宽 | 1280px | unchanged |
| Ultra 超宽 | 1400px | unchanged |
| Full 全宽 | `max(640px, column − 176px)` | collapsed to icon rail |
| Custom 自定义 | width from a native drag or typed in the menu | unchanged |

Fixed and custom widths are clamped to `max(640px, column − 176px)`.
The standard tier follows the app default (680–880px). Settings show each
fixed tier's nominal width. Full follows the current column maximum and
collapses the left sidebar.

## Features

- Uses the app's native width axis (`--dsh-chat-user-width` and
  `dsh.conversation.contentWidth`), so the built-in drag handles keep working.
- Persists the selected tier and restores it on the next visit; a width dragged
  with the native handles before installation is adopted as `custom`.
- Select a tier or enter a custom pixel width in Plugins → Width tiers → Settings.
- Custom widths accept exact values or − / + adjustments in 10px steps.
- The settings controls share the native width preference and apply immediately.
- Follows **Settings → Language** (中文 / English / 日本語 / Español / Français / Deutsch / Русский / Português), including the Settings plugin card's title and summary (`locale/<lang>.json`).
- Tier changes sync across tabs.
- Respects `prefers-reduced-motion`.
- Never touches the right panel. Only `full` collapses the left sidebar, and
  you can expand it again at any time.

## Install

```bash
dsh plugin --profile web add dsh-width-tiers
```

Restart `dsh web`, then hard-refresh the page. Open Plugins → Width tiers → Settings.

For a local checkout:

```bash
dsh plugin --profile web add link:/path/to/dsh-width-tiers
```

## Usage

- Open Plugins → Width tiers → Settings to choose a tier.
- Enter a custom width and press Enter or leave the field to apply it, or use − / +.
- Dragging any native handle switches to `Custom`; the plugin steps aside while
  you drag.
- `Standard` clears the width preference and returns to the app default.
- `Full` collapses the left sidebar; the icon rail stays available.

## How it works

- Mounts width controls into the `plugins.bundle.config` slot. The plugin fiber
  owns the controller lifetime and the settings view subscribes to its snapshots.
- Locates the conversation body that declares `--dsh-chat-content-width`
  (prefers `[data-conversation-content]`, skips the right sidebar's embedded
  conversation) and writes `--dsh-chat-user-width` on that element itself: from
  DSH 0.2.3 the property is registered with `inherits: false`, so a value on an
  ancestor never reaches the `var()` that resolves it.
- Stores the configured target in the app preference; only the inline width is
  clamped to `max(640px, column − 176px)`.
- Watches the column with `ResizeObserver` so `full` follows sidebar, rightbar
  and window changes.
- Drives panels through `ctx.layout` and registers copy through `ctx.locale`.

## Compatibility

- DSH Web 0.2.x / 0.3.x / 0.4.x with a `web` or Desktop profile (`plugins.bundle.config` slot and `slots`
  service); declared in `engines.dsh` as `>=0.2.2-rc.3 <0.5.0-0`.
- Width axis checked against DSH 0.2.2-rc.3, 0.2.3-alpha.2 and 0.3.0-rc.4 in
  the live Web UI: 640px floor, 176px handle budget, `--dsh-chat-*` variables,
  `data-width-handle`, layout/locale services.


Verified on DSH Desktop 0.4.0-rc.1 with dsh-theme-claude 1.4.1. Ultra and Full widen both the
transcript and composer. Full collapses the left sidebar, and the selected
tier survives a page reload. All 58 tests, type checking, build,
and client bundle verification pass. The native width and slot APIs are
compatible. The plugin settings page uses the same controller and width preference.

## Development

```bash
pnpm install
pnpm build        # src/ -> lib/ (host entry + loader-wrapped client bundle)
pnpm typecheck
pnpm test         # vitest: controller (jsdom) + picker component suites
pnpm verify:client
```

The sources live in `src/` (`src/index.ts` is the no-op host entry, the
feature lives in `src/client/`); `lib/` is the built, published payload. The
vitest suites import the sources directly: the controller runs under jsdom and
the picker is rendered with Testing Library, so no live DSH instance is
required. `verify:client` checks the built bundle contract. Development needs
Node 22+ and pnpm.

## Notes

- Wider fixed tiers are clamped on narrow windows.
- A custom width dragged on a narrow window is clamped by the app before it is
  recorded.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 aaronlei.
