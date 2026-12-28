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
  <a href="#compatibility"><img alt="DSH 0.2.2+ / 0.3.x / 0.4.x" src="https://img.shields.io/badge/DSH-0.2.2%2B%20%7C%200.3.x%20%7C%200.4.x-blue?style=flat-square"></a>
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

Fixed and custom widths are clamped by the app to
`max(640px, column − 176px)`; the standard tier follows the app default
(680–880px). The menu always lists each tier's nominal width (1120/1280/1400); only the
button shows the width actually applied after the clamp (on an 800px column,
Wide reads 1120px in the menu and 640px on the button once selected).
`Full` follows the live column maximum and is marked as hiding the left
sidebar, so selecting it can widen the column and change its own value.

## Features

- Uses the app's native width axis (`--dsh-chat-user-width` and
  `dsh.conversation.contentWidth`), so the built-in drag handles keep working.
- Persists the selected tier and restores it on the next visit; a width dragged
  with the native handles before installation is adopted as `custom`.
- A custom width can be typed exactly in the menu or stepped with − / + in
  10px steps; values are clamped to the current column's 640px–maximum range,
  and native handle drags still record custom.
- The plugin's settings page (Plugins → Width tiers → Settings) offers the same
  tier tiles, custom width field and − / + steppers; changes are persisted and
  apply when you return to a conversation.
- On first install a one-time hint points at the picker and keeps the button
  fully visible until dismissed.
- A native drag closes an open menu, and the settled width is announced through
  a polite live region for screen readers.
- Follows **Settings → Language** (中文 / English / 日本語 / Español / Français / Deutsch / Русский / Português), including the Settings plugin card's title and summary (`locale/<lang>.json`).
- Menu rows describe the tiers; the button shows the width actually applied.
- Menu supports ArrowUp/Down, Home/End, Escape and Tab, with focus restoration.
- Tier changes sync across tabs.
- Respects `prefers-reduced-motion`.
- Never touches the right panel. Only `full` collapses the left sidebar, and
  you can expand it again at any time.

## Install

```bash
dsh plugin --profile web add dsh-width-tiers
```

Restart `dsh web`, then hard-refresh the page. A six-bar picker appears at the
bottom-right, and the same controls are available on the plugin's Settings tab
(Plugins → Width tiers → Settings).

For a local checkout:

```bash
dsh plugin --profile web add link:/path/to/dsh-width-tiers
```

## Usage

- The plugin's settings page (Plugins → Width tiers → Settings) offers the same
  tier tiles, custom width entry and − / + steppers; changes apply when you
  return to a conversation.
- Click the picker and choose a tier.
- Enter an exact custom width in the menu field and press Enter, or use − / +;
  this switches to `Custom` and keeps the menu open for further adjustments.
- Picking `Custom` before the first drag opens a guide at the right edge; drag
  a native handle to record a width.
- Dragging any native handle switches to `Custom`; the plugin steps aside while
  you drag.
- `Standard` clears the width preference and returns to the app default.
- `Full` collapses the left sidebar; the icon rail stays available.

## How it works

- Mounts the picker into the frame-wide `shell.overlay` slot; the plugin fiber
  owns the controller lifetime, so no listeners or timers outlive it.
- Also contributes a card to the plugin page's `plugins.bundle.config` slot
  (keyed by the bundle's package name, `dsh-width-tiers`), so the plugin
  Settings tab renders the same controls; both views share one controller and
  one injected prop face.
- The controller publishes an immutable snapshot (tier, menu, guide); the React
  picker renders it and dispatches actions, so the view can remount without
  rebuilding observers.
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

- DSH Web 0.2.x / 0.3.x / 0.4.x with a `web` profile: the floating picker uses
  `shell.overlay`, the settings card uses `plugins.bundle.config` (keyed by the
  bundle's package name) and both use the `slots` service; declared in
  `engines.dsh` as `>=0.2.2-rc.3 <0.5.0-0`.
- Width axis checked against DSH 0.2.2-rc.3, 0.2.3-alpha.2 and 0.3.0-rc.4 in
  the live Web UI: 640px floor, 176px handle budget, `--dsh-chat-*` variables,
  `data-width-handle`, layout/locale services.
- DSH 0.4.0-rc.1: smoke-tested on the Web profile (Linux) in the live UI —
  floating picker, plugin Settings card, tier / custom / full / standard
  selection, persisted width preference and the resolved chat width.
  `plugins.bundle.config` exists since 0.2.2-rc.3, but the settings card
  itself has not been live-tested on 0.2.x / 0.3.x. Native handle drags were
  not exercised in this smoke run.
- Narrow screens: the picker hides while the sidebar drawer
  (`data-sidebar-drawer`) is open and follows the on-screen keyboard.

## Development

```bash
pnpm install
pnpm build        # src/ -> lib/ (host entry + loader-wrapped client bundle)
pnpm typecheck
pnpm test         # vitest: controller (jsdom) + picker/settings component suites
pnpm verify:client
```

The sources live in `src/` (`src/index.ts` is the no-op host entry, the
feature lives in `src/client/`); `lib/` is the built, published payload. The
vitest suites import the sources directly: the controller runs under jsdom and
the picker and settings card are rendered with Testing Library, so no live DSH instance is
required. `verify:client` checks the built bundle contract. Development needs
Node 22+ and pnpm.

## Notes

- Wider fixed tiers are clamped on narrow windows.
- A custom width dragged on a narrow window is clamped by the app before it is
  recorded.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 aaronlei.
