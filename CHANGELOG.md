# Changelog

## [2.1.0] - 2026-12-29

### Added

- **Plugin settings page width controls.** The Plugins → Width tiers →
  Settings page now provides the same six tiers and exact custom-width input
  (px, − / + 10px) as the floating picker. Both entries share one controller
  and injection surface, so changes stay in sync immediately and persist.
- **Custom plugin icon.** A new 64×64 `icon.svg` (blue-purple rounded tile
  with four ascending bars and a right-hand width handle) is declared in
  `package.json` and shipped in `files`; plugin lists and cards use it, and
  the settings card mark uses the matching monochrome four-bar glyph.
- **DSH 0.4 support.** `engines.dsh` is now `>=0.2.2-rc.3 <0.5.0-0`, covering
  DSH 0.2.x / 0.3.x / 0.4.x; the README compatibility notes and package
  description are updated accordingly.

### Fixed

- **Settings page without a session root.** Choosing Standard clears the
  width preference first; choosing a fixed tier or a custom width writes the
  app preference first, so both resume immediately when a session returns
  instead of waiting for a retry backoff. With no recorded custom width, the
  input shows "Not set", the step buttons are disabled, and picking Custom
  only focuses the input.
- **Localized settings title.** The settings title is rendered through the
  slot's `t` seat and follows UI language changes instead of being frozen by
  a cached inject result.

### Verified

- **Checked on DSH 0.4.0-rc.1 in the live Web UI.** The Web-profile smoke run
  passes 27 checks covering the floating picker, the settings card,
  tier / custom / full / standard switching, width preference persistence
  and Chinese/English switching. 63 unit tests pass (8 new), along with
  typecheck, build and `verify:client`.

## [2.0.5] - 2026-12-18

### Added

- **Exact custom-width editing.** The picker menu now carries a number input
  with − / + buttons (±10px). Enter or blurring the field commits a value and
  switches to `Custom` while keeping the menu open; Escape discards the draft.
  Values are clamped to the live column range `640px` to
  `max(640px, column − 176px)`. Native handle drags and the first-use drag
  guide still record custom widths, and the editor is localized in all eight
  shipped languages with accessible labels.
- **First-run hint.** A fresh install shows a one-time bubble next to the
  floating button ("Resize the chat width here") and keeps the button fully
  visible until the hint disappears. Clicking the button, picking a tier,
  dragging a handle, or the 8-second timeout records `dsh.widthTierHintSeen`;
  the hint is not shown again. Profiles that already have a saved tier or
  custom width skip it.

### Changed

- **DSH compatibility is declared.** `engines.dsh` is now
  `>=0.2.2-rc.3 <0.4.0`, covering DSH 0.2.x and 0.3.x. The package
  description and both READMEs state the same range, and the badge reads
  `DSH 0.2.x / 0.3.x`. Versions outside the range are rejected at load.
- **React 19 development toolchain.** `react` and `react-dom` are now
  `^19.3.1`, and `@types/react` / `@types/react-dom` are `~19.3`, matching the
  React 19 runtime that DSH already provides through its shared module table.
  Sources needed no changes; the client bundle's only functional additions
  are the two features above.

### Verified

- **Checked against DSH 0.3.0-rc.4 in the live Web UI.** The existing 61
  end-to-end checks (tiers, clamping, persistence, sidebar collapse, drag
  guide, native handle takeover, narrow drawer, English locale, console
  cleanliness) still pass, and 15 new checks cover the first-run hint, typed
  custom widths, 10px steps, out-of-range clamping and Escape cancellation:
  76 checks in all. 55 unit tests pass (13 new), along with typecheck, build
  and `verify:client`.

## [2.0.4] - 2026-11-25

### Fixed

- **Medium / Wide / Ultra apply again on DSH 0.2.3.** 0.2.3 registers
  `--dsh-chat-user-width` as `@property { syntax: '*'; inherits: false }`, so a
  value written on an ancestor no longer reaches the `var()` that resolves
  `--dsh-chat-content-width`. The plugin still published on
  `[data-conversation-content]`'s parent (where the property used to inherit),
  so every fixed tier was silently dropped: only `standard` (which writes
  nothing) and `full` (whose sidebar collapse makes the app republish onto the
  right element) appeared to work. The width is now written on the width root
  itself, matching where the app publishes it, and the tier takes effect
  immediately instead of after the next resize or reload.
- **The standard tier reports the app's real default.** 0.2.3 lowered the
  no-preference ceiling from 920px to 880px
  (`clamp(680px, column × 0.64, 880px)`); the picker and the width readout
  follow it.

### Changed

- **Drags recorded before 0.2.3 stay readable.** A press on a native handle
  reads the inline width from the root first and the parent second, so a custom
  width published on the old element is still adopted and recorded.

### Verified

- **Checked against DSH 0.2.3-alpha.2 in the live Web UI.** Every tier now
  resolves at once: medium 1120px, wide 1280px, ultra 1400px, full 1568px
  (column 1744px), standard 880px; the width survives reload, and the drag
  guide, custom adoption, menu/dialog copy and the narrow-screen drawer are
  unchanged. 61 end-to-end checks passed. The e2e probe read the parent's
  inline value — the element the regression was written to — so it is now an
  assertion on the width actually resolved for the transcript.

## [2.0.3] - 2026-11-19

### Changed

- **Cleaner manifest, one read per snapshot.** `dsh.client.inject` no longer
  names `@deepseek-ai/dsh-client-ui-slots`: in 0.2.2-rc.3 the slot system ships
  inside the Web frontend's static module table, so the edge matched no package
  row and was inert. The entry and the controller now share one service-type
  source, and a snapshot measures the width root and reads the recorded custom
  width once before deriving the button, hint and menu values.
- **Menu rows describe tiers; only the button reports what is applied.**
  Fixed tiers keep 1120/1280/1400 in the menu, and no row changes when the
  layout changes or a tier is selected; the button shows the clamped
  width actually in effect, and the `full` row notes that it hides the
  sidebar. The tooltip also lists definitions, not per-launch clamps.

### Added

- **The settled width is announced to screen readers.** The decorative guide
  stays `aria-hidden`, and a visually hidden `role="status"` region receives
  the localized width once a drag settles (and the hint when the guide opens),
  so a screen reader does not narrate every pointer move.

### Fixed

- **A width dragged before installation now shows as `custom`.** When no tier
  is recorded but the app already carries a native width preference, the
  plugin adopts that width instead of claiming the app default while the
  transcript is wider. The adopted preference is not claimed for removal on
  unload.
- **A native drag closes an open menu.** Pressing a `[data-width-handle]`
  while the tier menu is open used to leave the menu floating over the guide;
  focus now returns to the picker button instead of a hidden row.

### Verified

- **Checked against DSH 0.2.2-rc.3 in the live Web UI.** Booted the rc.3 Web
  app with this bundle and drove it end to end: picker mount in
  `shell.overlay`, tier writes and the 640/176 clamp (including re-clamp on
  resize), persistence across reload, `full` sidebar collapse, the first-use
  custom guide, native-handle interception (including the menu closing on a
  drag), the settled-width live-region announcement, adoption of a width
  dragged before installation, stable menu definitions (including the selected
  row) while `full` collapses the sidebar, Chinese/English copy, and the
  narrow-screen drawer hiding.
  61 checks passed; `shell.overlay`,
  `data-conversation-content`, `data-width-handle`, `data-sidebar-*`,
  `ctx.slots`/`ctx.layout`/`ctx.locale` and the theme tokens the plugin uses
  are unchanged from alpha.3.

## [2.0.2] - 2026-11-04

### Added

- **Localized plugin-page metadata.** The plugin inventory now reads
  `locale/<lang>.json` (`meta.title` / `meta.description`), so the Settings
  plugin card shows a localized title and summary in zh / ja / es / fr / de /
  ru / pt instead of the English `package.json` description. The package
  exports `./locale/*.json` and ships the directory.

### Changed

- **Fixed tiers advertise the width the column can actually hold.** On a
  narrow column `medium`/`wide`/`ultra` used to show their nominal
  (1120/1280/1400px) even though the app clamps them to
  `max(640px, column − 176px)`. The menu and button values now show
  `min(nominal, app maximum)`, so a 1280px row on an 800px column reads
  640px instead of promising a width the transcript never reaches. The
  applied and persisted target is unchanged.

### Fixed

- **The tier menu stays inside a short viewport.** It now caps its height at
  `100dvh − 280px` and scrolls its rows instead of clipping the top of a
  six-row menu on phone landscape or zoomed-in windows.
- **The picker and menu follow the on-screen keyboard.** `visualViewport`
  resize/scroll publish the occluded height as
  `--dsh-width-keyboard-inset`, which the button and menu add to their fixed
  `bottom`; the drag guide also clamps to the visible band and recenters its
  fallback placement above the keyboard. The inset is cleared on dispose.
- **The picker is hidden while the narrow-screen sidebar drawer is open.**
  DSH 0.2.2-alpha.3 renders the sidebar as a drawer under 768px with a mask
  above `shell.overlay`; the picker stayed visible but unclickable underneath
  it. The button, menu and guide now hide while
  `[data-sidebar-drawer]:not([data-sidebar-collapsed])` is present.

### Verified

- **Checked against DSH 0.2.2-alpha.3.** The width axis (`--dsh-chat-*`,
  `[data-conversation-content]`, `[data-width-handle]`), `shell.overlay`,
  `slots.register` options and `layout.toggleSidebar` are unchanged; the
  narrow-screen drawer adds `data-sidebar-drawer` while
  `[data-sidebar-collapsed]` and the `full` tier's collapse/restore keep
  working. Controller tests cover the drawer-collapse ownership, fixed-tier
  values on a narrow column and the keyboard inset.

## [2.0.1] - 2026-10-29

### Added

- **All eight languages DSH 0.2.2 ships.** The dictionaries now cover
  日本語, Español, Français, Deutsch, Русский and Português (`pt`, including
  `pt-PT` browser requests) alongside 中文 and English. Each locale registers
  through the service's per-language `register(ns, locale, dict)` form, and
  languages without a dictionary still fall back to English.

### Verified

- **No runtime change required for DSH 0.2.2.** Its width axis still
  publishes `--dsh-chat-user-width` on the parent of
  `[data-conversation-content]`, keeps the `dsh.conversation.contentWidth`
  preference, the 640/176px clamp and the `[data-width-handle]` drag handles,
  and still renders `[data-shell-overlay]`, `[data-sidebar-collapsed]` and
  `layout.toggleSidebar`, so the picker, the drag guide and the `full` tier's
  sidebar collapse keep working unchanged.

## [2.0.0] - 2026-10-23

### Changed

- **The picker is now a React component in `shell.overlay`.** The plugin
  fiber owns the width controller (observers, storage, native-handle
  interception) and publishes an immutable snapshot; `WidthTierPicker` renders
  the button, menu and drag guide from it. No nodes are appended to
  `document.body`, and menu focus, keyboard handling and click-away stay in the
  view. `dsh.client` lists `@deepseek-ai/dsh-client-ui-slots`.
- **Minimum supported DSH Web is now 0.2.x** (the slot system with the
  frame-wide `shell.overlay` seat and the `slots` service).
- **Source tree and build pipeline.** The client is now maintained as
  TypeScript under `src/client/**` and built with tsdown into the same
  loader-wrapped `lib/client.js`; the host entry is built from `src/index.ts`.
- **Tests moved to vitest.** The controller runs under jsdom (tier restore,
  width preference ownership, sidebar ownership, native drag capture, storage
  sync, resize follow, dispose) and the picker is covered with Testing Library
  (menu open/focus, selection, Escape, arrow keys, guide rendering, ARIA state).
- Added `pnpm build`, `pnpm typecheck`, and `pnpm verify:client`; `prepack`
  rebuilds the published artifacts.

### Fixed

- **DSH keyboard shortcuts work again while the plugin is loaded.** The tier
  menu kept `role="menu"` in the document while hidden, and DSH's shortcut
  service treats any `[role="menu"]` as an open modal without checking
  visibility, so every shortcut was blocked — including the double Escape that
  stops a response and the settings shortcut. The React picker now exposes the
  role only while the menu is open.

## [1.0.9] - 2026-10-22

### Fixed

- **A fixed tier picked on a narrow column no longer pins the width there.**
  The plugin used to mirror the clamped px (e.g. 824px) into the app's
  `dsh.conversation.contentWidth` preference, so widening the window kept the
  old clamp; the menu advertised 1280px while the transcript stayed at 824px.
  The preference now stores the configured target (1120/1280/1400px, the
  recorded custom width, or the live cap for `full`), and the plugin only
  applies the clamped px inline for the current column.
- **Reduced-motion support:** the picker transition and pulse animation are
  disabled under `prefers-reduced-motion: reduce`.
- **A zero-layout root no longer persists the 640px floor.** Picking a tier
  while the conversation body had no layout box skipped the apply instead of
  writing 640 into the app preference; fixed/custom targets are still stored
  and the width is applied once the column becomes measurable.
- **`pointercancel` ends the custom-drag guide.** A cancelled touch/pen drag
  no longer leaves the bubble stuck in dragging mode where click-away could
  not dismiss it.
- **Lifecycle cleanup completed.** The `load` listener, `storage` listener,
  `pointercancel` listener, resize animation frame and `pulse` timer are
  removed/cleared on dispose; resize events now share one animation frame
  instead of scheduling one each.
- **Sidebar ownership survives intermediate tiers.** `full -> custom/drag ->
  standard` now restores a sidebar the plugin collapsed, instead of losing the
  ownership flag. Unloading also restores that sidebar.
- **Unload hands the app its preference back.** The plugin removes the exact
  `dsh.conversation.contentWidth` value it wrote (leaving a native-drag value
  untouched) and removes its inline width override.
- **The root lookup prefers `[data-conversation-content]` and excludes the
  right sidebar's embedded conversation**, so a sidebar chat cannot be
  mistaken for the main transcript on a page without one.
- **Menu accessibility and feedback:** ArrowUp/ArrowDown/Home/End/Escape
  navigation with focus restoration, a visible focus ring, six level bars
  (full = five lit, custom = all six), and tier changes synchronized across
  tabs through `storage`.

### Changed

- `standard` remains the app-default reset: it clears
  `dsh.conversation.contentWidth` (including a value left by an earlier native
  drag) and removes the inline width.
- The `button.title`/menu values and test suite were extended for the new
  preference semantics, zero-layout recovery, pointercancel, sidebar
  ownership, keyboard navigation, storage sync and resize-frame
  deduplication.
- Contract-checked against DSH `0.2.1-rc.2` (640px floor, 176px handle
  budget, width variables, handle attributes, layout/locale services): no
  differences from the checked `0.2.1-rc.1` axis. Regression coverage runs on
  a Node DOM stub plus a minimal headless-Chrome page; no end-to-end run
  against a live dsh instance yet.

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.8] - 2026-10-17

### Changed

- **The picker no longer resolves every tier against the live column** — the
  fixed tiers keep their nominal px (medium 1120px, wide 1280px, ultra
  1400px). Standard shows the app default px it resolves to right now
  (`clamp(680px, column × 0.64, 920px)`, e.g. 710px); full shows the live
  maximum (`column − 176px`, e.g. 934px) instead of a prose label. Custom
  shows its recorded width or 「未设置 / Not set」. Previously all values were
  re-resolved at the current column, so on a narrow window medium/wide/ultra
  all read the same clamped px (e.g. 934px) and the shelf looked broken.
- **Custom is actionable before the first drag** — the menu item is no longer
  disabled. Picking it keeps the current width and opens a guide at the
  conversation's right edge: the native right handle is highlighted and a
  bubble shows「拖拽右侧边缘调整对话宽度 / Drag the right edge to resize」.
  Click-away or Escape cancels the guide and restores the previous tier.

### Fixed

- **The width readout only appeared on the first custom drag** — the guide was
  opened exclusively for an unset custom width, so later drags had no handle
  highlight and no live px bubble. Every handle press now opens the readout
  (live width while dragging, final value for 800ms after release), whether
  custom was already recorded or the drag started directly from another tier.
- **DSH 0.2.1-rc.1 width axis contract-checked** — the width axis, mount gate
  and layout/locale services are unchanged from 0.2.0-rc.2; confirmed by
  bundle diff against the 0.2.1-rc.1 `dsh-client-ui-conversation` /
  `dsh-client-ui-layout` packages (not yet re-run end-to-end on a live
  0.2.1-rc.1 instance). The window-width clamp seen after upgrading is the
  app's native `column − 176px` cap, not a regression.

## [1.0.7] - 2026-10-08

### Fixed

- **Menu and title advertised widths the app no longer applies** — `standard`
  still read `748px` and `full` read `100%`, both hard-coded leftovers from
  before 1.0.6 (standard now resolves through the app's own
  `clamp(680px, column × 0.64, 920px)`, full through `column − 176px`). Every
  tier now shows the px it resolves to at the **live column**, so a clamped
  tier reads its real value on narrow windows (e.g. `宽 668px` instead of
  `1280px`). The copy is refreshed when the menu opens and, within a frame,
  after a window resize.

### Changed

- **`medium` raised 960px → 1120px** — the app's `standard` default caps at
  920px, so 960px was only 40px away and read as the same width on wide
  windows. The shelf is now 920 → 1120 → 1280 → 1400 → `full`, and narrow
  windows still clamp through the same `column − 176px` cap (the menu shows
  the clamped value).
- **DSH 0.2.0-rc.2 verified compatible** — the width axis
  (`ConversationWidthControls`, `--dsh-chat-user-width`,
  `dsh.conversation.contentWidth`), the mount gate (`[data-shell-overlay]`),
  `[data-sidebar-collapsed]`, the layout/locale services, the client module
  loader and the `dsh.bundle.patch` flow are unchanged from 0.1.7; 0.2.0's new
  `dsh.client.external` / `immediately` fields are optional. Checked by
  contract diff plus an end-to-end run against a live 0.2.0-rc.2 instance
  (all six tiers, sidebar collapse/restore, resize clamping, no console
  errors). 0.2.0's removal of `data-shell-leading-band` /
  `data-panel-conversation` does not affect this plugin.
- README: the 1.0.6 removal of the right-panel handling is now reflected
  (the old "non-standard tiers close the details panel" text was stale), and
  the supported-version note covers 0.2.0.

## [1.0.6] - 2026-09-23

### Fixed

- **Native drag handles muted on DSH 0.1.7-alpha.1** — 0.1.7 added transcript
  width drag handles (`ConversationWidthControls`) that publish
  `--dsh-chat-user-width` on the conversation body's parent, while
  `--dsh-chat-content-width` now resolves from it. The 1.0.5 inline
  `!important` override of `--dsh-chat-content-width` sat on top of that axis,
  so dragging a handle no longer changed anything (and the handle hit zones
  collapsed to zero width on wide tiers).
- **Sidebar covered the transcript** — the same forced override let the
  transcript overflow its center column, and the neighboring sidebar /
  rightbar grid columns painted over the overflow ("对话窗口被边侧栏覆盖").
- **Rightbar covered the conversation（对话窗口被边侧栏覆盖）** — the 1.0.x
  self-heal called `layout.closeRightbar()` on every heal while a
  non-standard tier was active. On 0.1.7 the rightbar panel lives in its own
  seat: `closeRightbar()` only retracts the grid **track** while the seat
  stays expanded, so the panel kept rendering as an overlay pinned to the
  frame's right edge — hanging over and covering the conversation. The
  plugin no longer touches the rightbar at all; the app's width axis yields
  space to the panel on its own. Verified end-to-end against a live
  0.1.7-alpha.1 instance (rightbar track persists, transcript re-clamps and
  stays clear of the panel).

### Changed

- **Drives the app's native width axis** — tiers now write
  `--dsh-chat-user-width` (no `!important`) on the same element the app
  publishes to, and mirror the value into the app's own
  `dsh.conversation.contentWidth` preference, so window resizes and
  conversation remounts re-clamp through the app's `resolveContentWidth`
  (max = column − 176px handle budget). No value can overflow the column
  anymore.
- **New `custom` tier** — pressing a native drag handle flips the picker to
  自定义 / Custom (all level bars lit); the settled width is recorded and
  stays re-selectable from the menu (e.g. 宽 1280px ↔ custom 1100px). The
  custom menu item is disabled until the first drag.
- **`full` follows the live column** — instead of a literal `100%`, full now
  equals the column minus the handle budget and re-resolves after the sidebar
  collapse animation settles, so it always fills the widened column.
- `standard` clears the app width preference (back to the app default
  `clamp(680px, column × 0.64, 920px)` — the 0.1.7 default, not the old
  748px).

## [1.0.5] - 2026-09-11

### Fixed

- **Picker button missing on DSH 0.1.5-rc.2** — after upgrading DSH, the
  floating width picker no longer appeared at the bottom-right corner. The
  0.1.5-rc.2 layout overhaul replaced the details panel with the rightbar:
  `data-details-collapsed` was removed entirely, and `data-sidebar-collapsed`
  became conditionally rendered (`sidebarCollapsed || void 0`), so with the
  sidebar expanded the button's mount gate never matched and the button was
  never attached.

### Changed

- **Mount gate no longer depends on collapsed markers** — the button now
  waits for the AppFrame overlay layer (`[data-shell-overlay]`), which is
  rendered unconditionally once the shell exists, instead of the removed
  `data-details-collapsed` / conditional `data-sidebar-collapsed` attributes.
- **Right panel handling via the new layout API** — non-standard tiers now
  close the right panel through `layout.closeRightbar()` (idempotent), since
  `layout.closeDetails` no longer exists; the MutationObserver attribute
  filter was updated to the new `data-rightbar-collapsed` marker.

## [1.0.4] - 2026-09-04

### Changed

- **Self-contained bundle patch** — the plugin now ships a `cordis.patch.yml`
  that registers its own loader entry, so installing it (via `dsh plugin add`)
  requires no manual `cordis.patch.yml` edits in the profile.

## [1.0.3] - 2026-08-23

### Changed

- **Floating picker no longer floats over content** — it now **collapses to a
  slim blue vertical bar docked at the window's right edge** (10px from the
  border) and expands back to the full round button on hover / keyboard focus,
  so it no longer blocks the message area or the send button.
- **Collapsed bar shows the current tier** — the bar holds equal-length white
  bars whose lit ones mirror the active tier (same as the round button's
  varying-length bars).
- **Stable hover, no flicker** — a fixed transparent 36×36 hit area carries
  the hover state, so the shape no longer flips between bar and circle at the
  bottom-right corner.

### Fixed

- **Button no longer covers the message send button** — it is raised above the
  composer so the two never overlap.

## [1.0.2] - 2026-08-18

### Fixed

- **Width tier no longer lost on conversation switch** — the tier now
  re-applies automatically when the chat tree remounts; previously it fell
  back to the default width until the page was refreshed.

### Changed

- **Smoother conversation switches** — the target width is applied as the
  new view appears, without a visible flash of the default width; self-heal
  no longer polls, so remounts do not cause jank.

## [1.0.1] - 2026-08-14

### Added

- **i18n (zh / en)** — all picker copy (tier labels, button `aria-label` and
  title) now follows the app's **Settings → Language** via the app's locale
  service (`ctx.locale.register` / `bind` + change subscription). Switching
  the language re-renders the button and menu immediately; the app's own
  fallback (browser language → zh) applies.

### Changed

- `dsh.client.inject` now also requires `@deepseek-ai/dsh-client-locale`
  alongside `@deepseek-ai/dsh-client-ui-layout`.

## [1.0.0] - 2026-08-14

First public release — published to the npm registry as `dsh-width-tiers`.

### Added

- **Chat content width tiers** for the DSH Web GUI: 标准 / 中等 / 宽 / 超宽 /
  全宽 (standard / medium / wide / ultra / full), applied as an inline
  override of the app's hard-coded `--dsh-chat-content-width: 748px` cap:

  | Tier | Content width | Sidebar |
  |---|---|---|
  | standard | 748px (app default) | untouched |
  | medium | 960px | untouched |
  | wide | 1280px | untouched |
  | ultra | 1400px | untouched |
  | full | 100% (fills the window) | collapsed to the icon rail |

- **Floating picker button** (bottom-right, above the composer) with five
  level-bars showing the current tier at a glance; the active tier is
  highlighted in the menu.
- **Persistent choice** — the selected tier is stored in `localStorage` and
  restored on the next visit.
- **Runtime element discovery** — the element defining
  `--dsh-chat-content-width` is located at runtime (first element with a
  non-empty computed value), so the override survives app bundle upgrades
  without depending on hashed class names.
- **Layout-service integration** — panels are driven through the app's layout
  service (`ctx.layout`), never by simulating clicks.
- **Non-destructive sidebar handling** — only the `full` tier collapses the
  sidebar, via the app's own toggle (never force-hidden or locked); returning
  to `standard` restores it only when this plugin collapsed it.
- **Details-panel handling** — non-standard tiers close the details panel for
  maximum reading width; `standard` leaves everything to the app.

### Packaging

- Dual entry points via `exports`: `"."` (server-side cordis no-op loader) and
  `"./client"` (browser bundle), declared through the `dsh.client` manifest so
  the Web boot serves it at `/plugins/dsh-width-tiers/client.js`.
- Scoped tarball: `lib/`, `LICENSE`, `README.md`, `README.zh.md` (8.7 kB).
- Requires Node.js ≥ 18 and a DSH Web client plugin system (`dsh ≥ 0.1.0-rc.x`
  with a `web` profile).

### Known limitations

- Content width cannot exceed the window: on narrow windows, wider tiers are
  capped by the available column; `full` (which also collapses the sidebar)
  gives the maximum.

[1.0.0]: https://github.com/aaronlei/dsh-width-tiers/releases/tag/v1.0.0
