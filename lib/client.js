window.__ModuleLoader__.load({
	id: "dsh-width-tiers",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/constants.ts
		/** LocalStorage key holding the selected tier. */
		const KEY = "dsh.widthTier";
		/** Legacy key from the pre-tier releases; removed on attach. */
		const OLD_KEY = "dsh.wide";
		/** Last user-dragged width (px), backing the `custom` tier. */
		const CUSTOM_KEY = "dsh.widthTierCustom";
		/** LocalStorage key recording that the first-run hint was shown or dismissed. */
		const HINT_KEY = "dsh.widthTierHintSeen";
		/** Upper bound (px) for custom-width edits while no layout box is available. */
		const CUSTOM_WIDTH_FALLBACK_MAX_PX = 6e3;
		/** How long the first-run hint stays visible before dismissing itself. */
		const FIRST_RUN_HINT_MS = 8e3;
		/** The app's own transcript width preference (ConversationWidthControls). */
		const APP_PREF_KEY = "dsh.conversation.contentWidth";
		/** Nominal content widths of the fixed tiers (px). */
		const NOMINAL_WIDTH_PX = {
			medium: 1120,
			wide: 1280,
			ultra: 1400
		};
		const DEFAULT_COLUMN_RATIO = .64;
		/** How long attach waits before falling back to a slow retry. */
		const READY_TIMEOUT_MS = 3e4;
		const ROOT_RETRY_MAX_MS = 2e3;
		const FALLBACK_HEAL_MS = 2e3;
		/** Attribute the plugin sets on <body> while a tier is active. */
		const TIER_ATTR = "data-dsh-width";
		/** Attribute the plugin sets on <body> while the custom-drag guide is open. */
		const GUIDE_ATTR = "data-dsh-width-guide";
		/** Body custom property carrying the on-screen-keyboard inset (px). */
		const KEYBOARD_INSET_VAR = "--dsh-width-keyboard-inset";
		// src/client/model.ts
		const TIERS = [
			{
				id: "standard",
				key: "tier.standard"
			},
			{
				id: "medium",
				key: "tier.medium"
			},
			{
				id: "wide",
				key: "tier.wide"
			},
			{
				id: "ultra",
				key: "tier.ultra"
			},
			{
				id: "full",
				key: "tier.full"
			},
			{
				id: "custom",
				key: "tier.custom"
			}
		];
		/**
		* Resolve a tier definition by id, falling back to `standard`.
		* @param id - stored or attributed tier id.
		* @returns the matching definition, or `standard`.
		*/
		function tierOf(id) {
			for (const tier of TIERS) if (tier.id === id) return tier;
			return TIERS[0];
		}
		/**
		* Read a positive persisted number, or null when absent or corrupt.
		* @param storage - backing storage.
		* @param key - storage key.
		* @returns the parsed positive number, or null.
		*/
		function readStoredNumber(storage, key) {
			try {
				const value = Number(storage.getItem(key));
				return Number.isFinite(value) && value > 0 ? value : null;
			} catch {
				return null;
			}
		}
		/**
		* Read the saved tier, defaulting to `standard` when absent or unknown.
		* @param storage - backing storage.
		* @returns a valid tier id.
		*/
		function getSavedTier(storage) {
			try {
				const value = storage.getItem(KEY);
				const found = TIERS.find((tier) => tier.id === value);
				return found === void 0 ? "standard" : found.id;
			} catch {
				return "standard";
			}
		}
		/**
		* The tier's configured target, before the app's column clamp. This is the
		* value persisted to the app preference: on a narrow column the app clamps it
		* for display, and when the window widens it restores the configured target
		* instead of staying pinned to the old clamp. `full` is inherently the live
		* maximum; `standard` has no target and delegates to the app default.
		* @param tier - selected tier.
		* @param columnWidth - live width of the app's width column (px).
		* @param customPx - recorded custom width, if any.
		* @returns the target width in px, or null for the app default.
		*/
		function tierTargetPx(tier, columnWidth, customPx) {
			switch (tier) {
				case "medium":
				case "wide":
				case "ultra": return NOMINAL_WIDTH_PX[tier];
				case "full": return fullWidthPx(columnWidth);
				case "custom": return customPx;
				default: return null;
			}
		}
		/**
		* The px actually applied to the column (same floor/max as the app's
		* `resolveContentWidth`).
		* @param tier - selected tier.
		* @param columnWidth - live width of the app's width column (px).
		* @param customPx - recorded custom width, if any.
		* @returns the clamped width in px, or null for the app default.
		*/
		function appliedTierPx(tier, columnWidth, customPx) {
			const target = tierTargetPx(tier, columnWidth, customPx);
			if (target === null) return null;
			const cap = fullWidthPx(columnWidth);
			return Math.min(Math.max(target, 640), cap);
		}
		/**
		* Resolve the app's default transcript width for a column.
		* @param columnWidth - live width of the app's width column (px).
		* @returns `max(680, min(column × 0.64, 880))`.
		*/
		function defaultWidthPx(columnWidth) {
			return Math.max(680, Math.min(columnWidth * DEFAULT_COLUMN_RATIO, 880));
		}
		/**
		* Resolve the widest transcript the column can hold (app clamp maximum).
		* @param columnWidth - live width of the app's width column (px).
		* @returns `max(640, column − 176)`.
		*/
		function fullWidthPx(columnWidth) {
			return Math.max(640, columnWidth - 176);
		}
		// src/client/styles.ts
		const css = [
			`
.dshwt-settings {
	--dshwt-text: var(--dsw-alias-label-primary, #16181d);
	--dshwt-text-2: var(--dsw-alias-label-secondary, #4d5563);
	--dshwt-text-3: var(--dsw-alias-label-tertiary, #6b7382);
	--dshwt-surface: var(--dsw-alias-bg-layer-2, #ffffff);
	--dshwt-surface-2: var(--dsw-alias-bg-layer-1, #f7f8fb);
	--dshwt-border: var(--dsw-alias-border-l2, #e4e8ef);
	--dshwt-border-strong: var(--dsw-alias-border-l3, #d3d9e4);
	--dshwt-brand: #4d6bfe;
	--dshwt-brand-strong: #3a55e8;
	--dshwt-brand-soft: color-mix(in srgb, var(--dshwt-brand) 10%, transparent);
	--dshwt-brand-line: color-mix(in srgb, var(--dshwt-brand) 42%, var(--dshwt-border));
	--dshwt-radius: var(--dsw-radius-md, 12px);
	--dshwt-radius-sm: var(--dsw-radius-sm, 8px);
	--dshwt-shadow-card: 0 1px 2px rgba(16, 24, 40, .04), 0 1px 3px rgba(16, 24, 40, .03);
	--dshwt-ring: 0 0 0 3px color-mix(in srgb, var(--dshwt-brand) 22%, transparent);
	position: relative;
	margin: 0;
	padding: 18px 20px 20px;
	border: 1px solid var(--dshwt-border);
	border-radius: var(--dshwt-radius);
	background: var(--dshwt-surface);
	box-shadow: var(--dshwt-shadow-card);
	color: var(--dshwt-text);
	font-size: 13px;
	line-height: 1.5;
	overflow: hidden;
}
.dshwt-settings::before {
	content: "";
	position: absolute;
	inset: 0 0 auto;
	height: 3px;
	background: linear-gradient(135deg, #5b78ff 0%, #4d6bfe 52%, #6a5cff 100%);
	opacity: .9;
}
body[data-ds-dark-theme] .dshwt-settings {
	--dshwt-text: var(--dsw-alias-label-primary, #eef0f4);
	--dshwt-text-2: var(--dsw-alias-label-secondary, #b3bac6);
	--dshwt-text-3: var(--dsw-alias-label-tertiary, #8c95a3);
	--dshwt-surface: var(--dsw-alias-bg-layer-2, #26272b);
	--dshwt-surface-2: var(--dsw-alias-bg-layer-1, #1e1f22);
	--dshwt-border: var(--dsw-alias-border-l2, #3a3c42);
	--dshwt-border-strong: var(--dsw-alias-border-l3, #4a4c54);
	--dshwt-brand: #7c93ff;
	--dshwt-brand-strong: #a5b6ff;
	--dshwt-shadow-card: 0 1px 2px rgba(0, 0, 0, .22);
}
.dshwt-settings *, .dshwt-settings *::before, .dshwt-settings *::after { box-sizing: border-box; }
.dshwt-settings-head { display: flex; gap: 11px; align-items: flex-start; margin-bottom: 16px; }
.dshwt-settings-mark {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 36px; height: 36px; border-radius: 10px;
	background: var(--dshwt-surface-2); border: 1px solid var(--dshwt-border);
	color: var(--dshwt-brand);
	box-shadow: 0 6px 16px -10px color-mix(in srgb, var(--dshwt-brand) 45%, transparent);
}
.dshwt-settings-headText { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dshwt-settings-title {
	margin: 0; font-size: 15px; font-weight: 650; line-height: 1.3;
	letter-spacing: .01em; color: var(--dshwt-text); text-wrap: balance;
}
.dshwt-settings-desc { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dshwt-text-3); }
.dshwt-settings-group { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dshwt-settings-label { font-size: 12px; font-weight: 600; letter-spacing: .02em; color: var(--dshwt-text-2); }
.dshwt-settings-tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(148px, 1fr)); gap: 8px; }
.dshwt-tier {
	appearance: none; display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
	width: 100%; padding: 10px 12px; border: 1px solid var(--dshwt-border);
	border-radius: var(--dshwt-radius-sm); background: var(--dshwt-surface);
	color: var(--dshwt-text-2); font: inherit; text-align: left; cursor: pointer;
	transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dshwt-tier:hover { border-color: var(--dshwt-brand-line); background: var(--dshwt-surface-2); color: var(--dshwt-text); }
.dshwt-tier:focus-visible { outline: none; border-color: var(--dshwt-brand); box-shadow: var(--dshwt-ring); }
.dshwt-tier[aria-pressed=true] {
	border-color: var(--dshwt-brand); background: var(--dshwt-brand-soft);
	color: var(--dshwt-brand-strong); box-shadow: 0 0 0 1px var(--dshwt-brand-soft);
}
.dshwt-tier-label { font-size: 13px; font-weight: 600; line-height: 1.35; }
.dshwt-tier-value { font-size: 12px; line-height: 1.4; color: var(--dshwt-text-3); font-variant-numeric: tabular-nums; }
.dshwt-tier[aria-pressed=true] .dshwt-tier-value { color: var(--dshwt-brand); }
.dshwt-tier-note { font-size: 11px; line-height: 1.4; color: var(--dshwt-text-3); }
.dshwt-settings-custom {
	display: flex; flex-direction: column; gap: 8px; margin-top: 16px; padding-top: 16px;
	border-top: 1px solid color-mix(in srgb, var(--dshwt-border) 70%, transparent);
}
.dshwt-stepper { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; max-width: 100%; }
.dshwt-step {
	appearance: none; display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 32px; height: 32px; padding: 0; border: 1px solid var(--dshwt-border-strong);
	border-radius: var(--dshwt-radius-sm); background: var(--dshwt-surface);
	color: var(--dshwt-text-2); font: inherit; font-size: 16px; line-height: 1; cursor: pointer;
	transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}
.dshwt-step:hover:not(:disabled) { border-color: var(--dshwt-brand-line); background: var(--dshwt-brand-soft); color: var(--dshwt-brand); }
.dshwt-step:focus-visible { outline: none; border-color: var(--dshwt-brand); box-shadow: var(--dshwt-ring); }
.dshwt-step:disabled { opacity: .45; cursor: not-allowed; }
.dshwt-stepper-field {
	display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px;
	border: 1px solid var(--dshwt-border-strong); border-radius: var(--dshwt-radius-sm);
	background: var(--dshwt-surface); transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dshwt-stepper-field:focus-within { border-color: var(--dshwt-brand); box-shadow: var(--dshwt-ring); }
.dshwt-stepper-field input {
	width: 76px; padding: 0; border: none; outline: none; background: transparent;
	color: var(--dshwt-text); font: inherit; font-size: 13px; font-variant-numeric: tabular-nums;
	text-align: right; appearance: textfield; -moz-appearance: textfield;
}
.dshwt-stepper-field input::-webkit-outer-spin-button, .dshwt-stepper-field input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.dshwt-stepper-field input::placeholder { color: var(--dshwt-text-3); opacity: 1; }
.dshwt-stepper-unit { color: var(--dshwt-text-3); font-size: 12px; }
.dshwt-settings-hint { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dshwt-text-3); }
@media (prefers-reduced-motion: reduce) { .dshwt-tier, .dshwt-step, .dshwt-stepper-field { transition: none; } }
`,
			"#dsh-wide-toggle{position:fixed;right:10px;bottom:calc(216px + var(--dsh-width-keyboard-inset,0px) + env(safe-area-inset-bottom,0px));z-index:999;display:flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:50%;overflow:hidden;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-label-secondary);box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;opacity:.72;transition:opacity .2s ease,width .2s ease,border-radius .2s ease,background .2s ease,color .2s ease}",
			"#dsh-wide-toggle::after{content:'';position:fixed;right:10px;bottom:calc(216px + var(--dsh-width-keyboard-inset,0px) + env(safe-area-inset-bottom,0px));width:36px;height:36px;pointer-events:auto}",
			".dshwt-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
			"#dsh-wide-toggle:hover{opacity:1}",
			"#dsh-wide-toggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px;width:36px;border-radius:50%}",
			"#dsh-wide-toggle:not(.hint):not(:hover):not(:focus-visible){width:10px;border-radius:6px}",
			"#dsh-wide-toggle:not(.hint):not(:hover):not(:focus-visible) svg rect{width:6px;x:5px}",
			"#dsh-wide-toggle.hint{opacity:1}",
			"#dsh-wide-toggle.active{background:var(--dsw-alias-state-business-primary);border-color:transparent;color:var(--dsw-static-neutral-00);opacity:1}",
			"#dsh-wide-toggle.pulse{animation:dsh-wide-pulse .65s ease-out}",
			"@media (prefers-reduced-motion:reduce){#dsh-wide-toggle{transition:none}#dsh-wide-toggle.pulse{animation:none}}",
			"@keyframes dsh-wide-pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--dsw-alias-state-business-primary) 60%,transparent)}100%{box-shadow:0 0 0 14px transparent}}",
			"#dsh-width-menu{position:fixed;right:20px;bottom:calc(264px + var(--dsh-width-keyboard-inset,0px) + env(safe-area-inset-bottom,0px));z-index:1000;min-width:196px;max-width:calc(100vw - 40px);max-height:calc(100vh - 280px);max-height:calc(100dvh - 280px);overflow-y:auto;overscroll-behavior:contain;padding:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-specific-menu);box-shadow:0 8px 28px rgba(0,0,0,.24);display:flex;flex-direction:column;gap:2px}",
			"#dsh-width-menu[hidden]{display:none}",
			"#dsh-width-menu button[data-tier]{display:flex;flex:none;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:18px;text-align:left;cursor:pointer}",
			"#dsh-width-menu button[data-tier]:hover{background:var(--dsw-alias-interactive-bg-hover)}",
			"#dsh-width-menu button[data-tier]:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}",
			"#dsh-width-menu button[data-tier].selected{background:var(--dsw-alias-interactive-bg-hover-solid);color:var(--dsw-alias-state-business-primary)}",
			"#dsh-width-menu .dshwm-value{color:var(--dsw-alias-label-tertiary);font-size:12px}",
			"#dsh-width-menu .dshwm-note{color:var(--dsw-alias-label-tertiary);font-size:11px;font-weight:400}",
			"#dsh-width-menu button[data-tier].selected .dshwm-value{color:var(--dsw-alias-state-business-primary)}",
			"#dsh-width-menu .dshwm-custom{display:flex;flex:none;align-items:center;gap:4px;margin-top:2px;padding:6px 6px 2px;border-top:1px solid var(--dsw-alias-border-l2)}",
			"#dsh-width-menu .dshwm-step{display:flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:15px;line-height:1;cursor:pointer}",
			"#dsh-width-menu .dshwm-step:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}",
			"#dsh-width-menu .dshwm-step:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}",
			"#dsh-width-menu .dshwm-step:disabled{opacity:.4;cursor:default;background:transparent}",
			"#dsh-width-menu .dshwm-input{flex:1;min-width:0;width:56px;padding:4px 6px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:18px;text-align:right;appearance:textfield;-moz-appearance:textfield}",
			"#dsh-width-menu .dshwm-input::-webkit-outer-spin-button,#dsh-width-menu .dshwm-input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}",
			"#dsh-width-menu .dshwm-input:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}",
			"#dsh-width-menu .dshwm-input::placeholder{color:var(--dsw-alias-label-tertiary);opacity:1}",
			"#dsh-width-menu .dshwm-unit{flex:none;color:var(--dsw-alias-label-tertiary);font-size:12px}",
			"#dsh-width-hint{position:fixed;right:calc(56px + env(safe-area-inset-right,0px));bottom:calc(219px + var(--dsh-width-keyboard-inset,0px) + env(safe-area-inset-bottom,0px));z-index:999;max-width:min(220px,calc(100vw - 80px));padding:6px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-specific-menu);color:var(--dsw-alias-label-primary);font-size:12px;line-height:16px;box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none;white-space:normal}",
			"#dsh-width-hint[hidden]{display:none}",
			"#dsh-width-guide{position:fixed;z-index:1001;display:flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-specific-menu);color:var(--dsw-alias-label-primary);font-size:12px;line-height:16px;box-shadow:0 8px 28px rgba(0,0,0,.24);pointer-events:none;white-space:nowrap;transform:translateY(-50%)}",
			"#dsh-width-guide[hidden]{display:none}",
			"#dsh-width-guide svg{flex:none;color:var(--dsw-alias-state-business-primary)}",
			"#dsh-width-guide[data-mode=live]{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}",
			"body[data-dsh-width-guide] [data-width-handle]{background:linear-gradient(to bottom,transparent calc(50% - 64px),color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent) calc(50% - 64px),color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent) calc(50% + 64px),transparent calc(50% + 64px));border-radius:3px}",
			"body[data-dsh-width-guide] [data-width-handle]::after{opacity:1}",
			"body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-wide-toggle,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-menu,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-hint,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-guide{opacity:0;visibility:hidden;pointer-events:none}"
		].join("");
		/**
		* Install the plugin stylesheet and return its removal disposer.
		* @returns removes the owned style element from the document head.
		*/
		function installStyles() {
			const styleTag = document.createElement("style");
			styleTag.dataset.plugin = "dsh-width-tiers";
			styleTag.textContent = css;
			document.head.appendChild(styleTag);
			return () => {
				if (styleTag.parentNode) styleTag.parentNode.removeChild(styleTag);
			};
		}
		// src/client/width-root.ts
		/** Whether an element resolves a non-empty `--dsh-chat-content-width`. */
		function hasWidthVar(el) {
			return getComputedStyle(el).getPropertyValue("--dsh-chat-content-width").trim() !== "";
		}
		function isSidebarConversation(el) {
			return typeof el.closest === "function" && el.closest("[data-sidebar-chat]") !== null;
		}
		/** The inline custom property carrying the transcript width preference (px). */
		const USER_WIDTH_VAR = "--dsh-chat-user-width";
		/**
		* Read the width published inline for the transcript.
		*
		* It has to sit on the element that declares `--dsh-chat-content-width`:
		* DSH 0.2.3 registers `--dsh-chat-user-width` with `inherits: false`, so a
		* value written on an ancestor never reaches the `var()` that resolves below
		* it. Clients before 0.2.3 published on that element's parent (the property
		* still inherited then), so both are read, nearest first.
		* @param root - element that declares `--dsh-chat-content-width`.
		* @returns the published width in px, or null when none is set.
		*/
		function inlineUserWidth(root) {
			for (const el of [root, root.parentElement]) {
				if (el === null) continue;
				const px = Number.parseFloat(el.style.getPropertyValue(USER_WIDTH_VAR));
				if (Number.isFinite(px) && px > 0) return px;
			}
			return null;
		}
		/**
		* Create the runtime locator. Cached; the app remounts the chat tree on
		* conversation switch, so re-location first walks the recorded child-index
		* path from <body> (React keeps the tree shape — O(depth), one style read)
		* and only falls back to a full scan.
		* @returns locator bound to this page's document.
		*/
		function createWidthRootLocator() {
			let widthRoot = null;
			let widthPath = null;
			function recordWidthPath(el) {
				const path = [];
				let node = el;
				while (node && node !== document.body) {
					const parent = node.parentNode;
					if (!parent || !parent.children) break;
					path.unshift(Array.prototype.indexOf.call(parent.children, node));
					node = parent;
				}
				widthPath = path.length > 0 ? path : null;
			}
			function firstWidthRoot(list) {
				for (let i = 0; i < list.length; i++) {
					const el = list[i];
					if (el === void 0 || isSidebarConversation(el)) continue;
					if (hasWidthVar(el)) return el;
				}
				return null;
			}
			function scanWidthRoot() {
				let found = firstWidthRoot(document.querySelectorAll("[data-conversation-content]"));
				if (found === null) found = firstWidthRoot(document.querySelectorAll("[class]"));
				if (found !== null) {
					widthRoot = found;
					recordWidthPath(widthRoot);
					return widthRoot;
				}
				widthRoot = null;
				widthPath = null;
				return null;
			}
			function find(allowScan = true) {
				if (widthRoot !== null && document.contains(widthRoot) && !isSidebarConversation(widthRoot)) return widthRoot;
				if (widthPath !== null) {
					let el = document.body;
					for (let i = 0; i < widthPath.length; i++) {
						if (el === null) break;
						const next = el.children[widthPath[i]];
						if (!next) {
							el = null;
							break;
						}
						el = next;
					}
					if (el !== null && el !== widthRoot && document.contains(el) && !isSidebarConversation(el) && hasWidthVar(el)) {
						widthRoot = el;
						return widthRoot;
					}
				}
				if (!allowScan) return null;
				return scanWidthRoot();
			}
			return {
				find,
				cached: () => widthRoot,
				reset: () => {
					widthRoot = null;
					widthPath = null;
				}
			};
		}
		function liveWidthPx(root) {
			const inline = inlineUserWidth(root);
			if (inline !== null) return Math.round(inline);
			const raw = getComputedStyle(root).getPropertyValue("--dsh-chat-content-width");
			const computed = Number.parseFloat(raw);
			if (Number.isFinite(computed) && computed > 0) return Math.round(computed);
			return Math.round(defaultWidthPx(root.offsetWidth));
		}
		// src/client/controller.ts
		/** Estimated bubble width used when placing the guide beside a drag handle. */
		const GUIDE_WIDTH_PX = 180;
		/** How long the settled width stays visible after a drag. */
		const GUIDE_HIDE_MS = 800;
		/** Default guide placement (frame edge, vertical center). */
		const GUIDE_FALLBACK = {
			left: "auto",
			right: "24px",
			top: "50%"
		};
		/**
		* Own the width-tier model: the app's native width axis, the tier/guide state
		* machine and persistence. Rendering lives in the React picker, which reads
		* `source` and dispatches `actions`; this controller never touches the picker
		* DOM, so the UI can remount without rebuilding observers.
		* @param options - layout service, locale subscription and translate function.
		* @returns observable state, actions and the disposer.
		*/
		function createWidthTiers(options) {
			const { layout, t } = options;
			const roots = createWidthRootLocator();
			const removeStyles = installStyles();
			const body = () => document.body;
			const listeners = /* @__PURE__ */ new Set();
			let snapshot;
			let menuOpen = false;
			let pulseSeq = 0;
			let hintVisible = shouldShowFirstRunHint();
			let hintTimer = null;
			let guideActive = false;
			let guideDragging = false;
			let guideFromMenu = false;
			let guideMode = "hint";
			let guideText = "";
			let announcement = "";
			let guideStyle = GUIDE_FALLBACK;
			let guideHandle = null;
			let guideHideTimer = null;
			let guideWidth = GUIDE_WIDTH_PX;
			let tierBeforeGuide = "standard";
			let keyboardInset = 0;
			function syncKeyboardInset() {
				const viewport = window.visualViewport;
				const next = viewport == null ? 0 : Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
				keyboardInset = next;
				if (next > 0) body().style.setProperty(KEYBOARD_INSET_VAR, `${next}px`);
				else body().style.removeProperty(KEYBOARD_INSET_VAR);
				if (guideActive) updateGuideStyle();
			}
			let preferenceOwned = false;
			let preferenceWritten = null;
			let collapsedByTier = false;
			function currentTier() {
				const value = body().getAttribute(TIER_ATTR);
				const found = value === null ? void 0 : TIERS.find((tier) => tier.id === value);
				return found === void 0 ? "standard" : found.id;
			}
			function getSavedTier$1() {
				try {
					return getSavedTier(window.localStorage);
				} catch {
					return "standard";
				}
			}
			function readNumber(key) {
				try {
					return readStoredNumber(window.localStorage, key);
				} catch {
					return null;
				}
			}
			function rootlessPreference(tier) {
				if (tier === "standard") return null;
				if (tier === "full") return void 0;
				if (tier === "custom") {
					const customPx = readNumber(CUSTOM_KEY);
					return customPx === null ? void 0 : String(Math.round(customPx));
				}
				return String(NOMINAL_WIDTH_PX[tier]);
			}
			function shouldShowFirstRunHint() {
				try {
					if (window.localStorage.getItem("dsh.widthTierHintSeen") !== null) return false;
					if (window.localStorage.getItem("dsh.widthTier") !== null) return false;
					if (window.localStorage.getItem("dsh.widthTierCustom") !== null) return false;
					return true;
				} catch {
					return false;
				}
			}
			function dismissHint() {
				if (!hintVisible) return;
				hintVisible = false;
				if (hintTimer !== null) {
					window.clearTimeout(hintTimer);
					hintTimer = null;
				}
				try {
					window.localStorage.setItem(HINT_KEY, "1");
				} catch {}
			}
			function startHintTimer() {
				if (!hintVisible || hintTimer !== null) return;
				hintTimer = window.setTimeout(() => {
					hintTimer = null;
					dismissHint();
					emit();
				}, FIRST_RUN_HINT_MS);
			}
			function normalizeCustomWidth(px) {
				const root = roots.find();
				const max = root !== null && root.offsetWidth > 0 ? Math.max(640, Math.round(fullWidthPx(root.offsetWidth))) : CUSTOM_WIDTH_FALLBACK_MAX_PX;
				return Math.min(Math.max(Math.round(px), 640), max);
			}
			function applyCustomWidth(px) {
				if (!Number.isFinite(px)) return;
				const next = normalizeCustomWidth(px);
				try {
					window.localStorage.setItem(CUSTOM_KEY, String(next));
				} catch {}
				dismissHint();
				if (guideActive) endGuide(false);
				applyTier("custom");
			}
			function isSidebarCollapsed() {
				return document.querySelector("[data-sidebar-collapsed]") !== null;
			}
			function collapseSidebar() {
				if (!isSidebarCollapsed()) layout.toggleSidebar();
			}
			function expandSidebar() {
				if (isSidebarCollapsed()) layout.toggleSidebar();
			}
			function definitionValue(tierId, root, customPx) {
				switch (tierId) {
					case "standard": return root === null ? "—" : `${Math.round(defaultWidthPx(root.offsetWidth))}px`;
					case "medium":
					case "wide":
					case "ultra": return `${NOMINAL_WIDTH_PX[tierId]}px`;
					case "full": return root === null ? "—" : `${Math.round(fullWidthPx(root.offsetWidth))}px`;
					case "custom": return customPx === null ? t("value.custom.unset") : `${Math.round(customPx)}px`;
				}
			}
			function appliedValue(tierId, root, customPx) {
				if (tierId === "standard" || tierId === "full") return definitionValue(tierId, root, customPx);
				if (tierId === "custom" && customPx === null) return definitionValue(tierId, root, customPx);
				if (root === null || root.offsetWidth <= 0) return definitionValue(tierId, root, customPx);
				const applied = appliedTierPx(tierId, root.offsetWidth, customPx);
				return applied === null ? definitionValue(tierId, root, customPx) : `${Math.round(applied)}px`;
			}
			function guideValueText() {
				const root = roots.find();
				const px = root === null ? null : liveWidthPx(root);
				return px === null ? "—" : `${px}px`;
			}
			function buildSnapshot() {
				const tier = currentTier();
				const def = tierOf(tier);
				const root = roots.find();
				const customPx = readNumber(CUSTOM_KEY);
				const customBase = root === null ? Math.round(defaultWidthPx(0)) : Math.round(liveWidthPx(root));
				const customMax = root !== null && root.offsetWidth > 0 ? Math.round(fullWidthPx(root.offsetWidth)) : CUSTOM_WIDTH_FALLBACK_MAX_PX;
				const values = new Map(TIERS.map((tierDef) => [tierDef.id, definitionValue(tierDef.id, root, customPx)]));
				const label = t(def.key);
				const value = appliedValue(tier, root, customPx);
				const summary = t("button.title.summary", {
					label,
					value
				});
				const hint = t("button.title.hint", { list: TIERS.map((tierDef) => `${t(tierDef.key)} ${definitionValue(tierDef.id, root, customPx)}`).join(" / ") });
				return {
					tier,
					menuOpen,
					pulse: pulseSeq,
					button: {
						active: tier !== "standard",
						label,
						value,
						ariaLabel: t("button.aria", {
							label,
							value
						}),
						title: `${summary}\n${hint}`
					},
					items: TIERS.map((tierDef) => ({
						id: tierDef.id,
						label: t(tierDef.key),
						value: values.get(tierDef.id) ?? "",
						note: tierDef.id === "full" ? t("tier.full.note") : void 0,
						selected: tierDef.id === tier
					})),
					custom: {
						value: customPx,
						base: customBase,
						min: 640,
						max: customMax,
						step: 10,
						label: t("custom.width"),
						decreaseLabel: t("custom.decrease"),
						increaseLabel: t("custom.increase")
					},
					hint: {
						visible: hintVisible,
						text: t("hint.firstRun")
					},
					guide: {
						active: guideActive,
						dragging: guideDragging,
						mode: guideMode,
						text: guideText,
						style: guideStyle,
						announcement
					}
				};
			}
			function emit() {
				snapshot = buildSnapshot();
				for (const listener of listeners) listener();
			}
			function applyContentWidth(tier) {
				const root = roots.find();
				if (root === null) {
					const preference = rootlessPreference(tier);
					if (preference === void 0) return;
					if (preference === null) {
						try {
							window.localStorage.removeItem(APP_PREF_KEY);
						} catch {}
						preferenceOwned = false;
						preferenceWritten = null;
					} else try {
						if (window.localStorage.getItem("dsh.conversation.contentWidth") !== preference) {
							window.localStorage.setItem(APP_PREF_KEY, preference);
							preferenceOwned = true;
							preferenceWritten = preference;
						}
					} catch {}
					return;
				}
				if (tier === "custom" && readNumber("dsh.widthTierCustom") === null) return;
				const targetPx = tierTargetPx(tier, root.offsetWidth, readNumber(CUSTOM_KEY));
				if (targetPx === null) {
					if (root.style.getPropertyValue("--dsh-chat-user-width") !== "" || preferenceOwned) {
						root.style.removeProperty(USER_WIDTH_VAR);
						try {
							window.localStorage.removeItem(APP_PREF_KEY);
						} catch {}
						preferenceOwned = false;
						preferenceWritten = null;
					}
					return;
				}
				const laidOut = root.offsetWidth > 0;
				if (!laidOut && tier === "full") return;
				if (laidOut) {
					const px = appliedTierPx(tier, root.offsetWidth, readNumber(CUSTOM_KEY));
					if (px !== null) {
						const next = String(Math.round(px));
						if (root.style.getPropertyValue("--dsh-chat-user-width") !== next + "px") root.style.setProperty(USER_WIDTH_VAR, next + "px");
					}
				}
				const preference = String(Math.round(targetPx));
				try {
					if (window.localStorage.getItem("dsh.conversation.contentWidth") !== preference) {
						window.localStorage.setItem(APP_PREF_KEY, preference);
						preferenceOwned = true;
						preferenceWritten = preference;
					}
				} catch {}
			}
			function applyTier(tier, persist = true) {
				announcement = "";
				body().setAttribute(TIER_ATTR, tier);
				if (persist) try {
					window.localStorage.setItem(KEY, tier);
				} catch {}
				applyContentWidth(tier);
				if (tier === "full") {
					if (!isSidebarCollapsed()) {
						collapseSidebar();
						collapsedByTier = true;
					}
				} else if (tier === "standard") {
					if (collapsedByTier && isSidebarCollapsed()) expandSidebar();
					collapsedByTier = false;
				} else if (!isSidebarCollapsed()) collapsedByTier = false;
				pulseSeq += 1;
				emit();
			}
			function fallbackGuideStyle() {
				if (keyboardInset <= 0) return GUIDE_FALLBACK;
				return {
					left: "auto",
					right: "24px",
					top: `${Math.max(24, Math.round((window.innerHeight - keyboardInset) / 2))}px`
				};
			}
			function computeGuideStyle() {
				const handle = guideHandle !== null && document.contains(guideHandle) ? guideHandle : document.querySelector("[data-width-handle=\"right\"]");
				const viewport = window.innerWidth || 0;
				if (handle === null || typeof handle.getBoundingClientRect !== "function" || viewport === 0) return fallbackGuideStyle();
				const rect = handle.getBoundingClientRect();
				const gap = 10;
				const visibleBottom = (window.innerHeight || 0) - keyboardInset;
				const top = `${Math.max(8, Math.min(rect.top + rect.height / 2, visibleBottom - 24))}px`;
				if (viewport - rect.right >= guideWidth + gap) return {
					left: `${rect.right + gap}px`,
					right: "auto",
					top
				};
				return {
					left: `${Math.max(8, rect.left - gap - guideWidth)}px`,
					right: "auto",
					top
				};
			}
			function updateGuideStyle() {
				if (!guideActive) return;
				const next = computeGuideStyle();
				if (next.left === guideStyle.left && next.right === guideStyle.right && next.top === guideStyle.top) return;
				guideStyle = next;
				emit();
			}
			function startGuide() {
				guideFromMenu = true;
				guideActive = true;
				guideDragging = false;
				guideHandle = null;
				body().setAttribute(GUIDE_ATTR, "custom");
				guideMode = "hint";
				guideText = t("guide.hint");
				announcement = guideText;
				guideStyle = computeGuideStyle();
				emit();
			}
			function startLiveGuide(handle) {
				if (guideHideTimer !== null) {
					window.clearTimeout(guideHideTimer);
					guideHideTimer = null;
				}
				menuOpen = false;
				announcement = "";
				guideActive = true;
				guideDragging = true;
				guideHandle = handle ?? null;
				body().setAttribute(GUIDE_ATTR, "custom");
				guideMode = "live";
				guideText = guideValueText();
				guideStyle = computeGuideStyle();
				emit();
			}
			function beginCustomGuide() {
				if (!guideActive) {
					tierBeforeGuide = currentTier();
					applyTier("custom");
				}
				startGuide();
			}
			function finishGuide() {
				if (!guideActive) return;
				guideDragging = false;
				guideMode = "live";
				guideText = guideValueText();
				announcement = t("guide.announce", { value: guideText });
				if (guideHideTimer !== null) window.clearTimeout(guideHideTimer);
				guideHideTimer = window.setTimeout(() => endGuide(false), GUIDE_HIDE_MS);
				emit();
			}
			function endGuide(restoreTier) {
				if (!guideActive) return;
				guideActive = false;
				guideDragging = false;
				if (guideHideTimer !== null) {
					window.clearTimeout(guideHideTimer);
					guideHideTimer = null;
				}
				guideMode = "hint";
				guideHandle = null;
				guideWidth = GUIDE_WIDTH_PX;
				guideStyle = GUIDE_FALLBACK;
				announcement = "";
				body().removeAttribute(GUIDE_ATTR);
				const restore = restoreTier && guideFromMenu && readNumber("dsh.widthTierCustom") === null;
				guideFromMenu = false;
				if (restore) applyTier(tierBeforeGuide);
				else emit();
			}
			const onGuidePointerMove = () => {
				if (!guideActive || !guideDragging) return;
				guideText = guideValueText();
				guideStyle = computeGuideStyle();
				emit();
			};
			document.addEventListener("pointermove", onGuidePointerMove, true);
			const isHandleEvent = (e) => e.target instanceof Element && e.target.closest("[data-width-handle]") !== null;
			const onHandlePointerDown = (e) => {
				if (!isHandleEvent(e)) return;
				dismissHint();
				const target = e.target;
				startLiveGuide(target.closest("[data-width-handle]"));
				if (currentTier() === "custom") return;
				body().setAttribute(TIER_ATTR, "custom");
				try {
					window.localStorage.setItem(KEY, "custom");
				} catch {}
				emit();
			};
			const onHandlePointerUp = (e) => {
				if (!isHandleEvent(e)) return;
				const root = roots.find();
				if (root !== null) {
					const px = inlineUserWidth(root);
					if (px !== null) try {
						window.localStorage.setItem(CUSTOM_KEY, String(Math.round(px)));
					} catch {}
				}
				if (guideActive) finishGuide();
				else emit();
			};
			const onHandlePointerCancel = () => {
				if (!guideActive || !guideDragging) return;
				endGuide(false);
			};
			document.addEventListener("pointerdown", onHandlePointerDown, true);
			document.addEventListener("pointerup", onHandlePointerUp, true);
			document.addEventListener("pointercancel", onHandlePointerCancel, true);
			const actions = {
				toggleMenu() {
					if (!menuOpen) dismissHint();
					menuOpen = !menuOpen;
					emit();
				},
				closeMenu() {
					if (!menuOpen) return;
					menuOpen = false;
					emit();
				},
				selectTier(tier) {
					dismissHint();
					menuOpen = false;
					if (tier === "custom" && readNumber("dsh.widthTierCustom") === null) {
						beginCustomGuide();
						return;
					}
					endGuide(false);
					applyTier(tier);
				},
				setCustomWidth(px) {
					applyCustomWidth(px);
				},
				stepCustomWidth(delta) {
					if (!Number.isFinite(delta)) return;
					const current = readNumber(CUSTOM_KEY);
					const root = roots.find();
					applyCustomWidth((current ?? (root === null ? Math.round(defaultWidthPx(0)) : Math.round(liveWidthPx(root)))) + delta);
				},
				cancelGuide() {
					endGuide(true);
				},
				measureGuide(width) {
					const next = Math.round(width);
					if (next <= 0 || next === guideWidth) return;
					guideWidth = next;
					if (!guideActive) return;
					guideStyle = computeGuideStyle();
					emit();
				}
			};
			let attached = false;
			let readyTimer = null;
			let slowTimer = null;
			let readyTimeout = null;
			function stopWaiting() {
				if (readyTimer !== null) {
					clearInterval(readyTimer);
					readyTimer = null;
				}
				if (slowTimer !== null) {
					clearInterval(slowTimer);
					slowTimer = null;
				}
				if (readyTimeout !== null) {
					window.clearTimeout(readyTimeout);
					readyTimeout = null;
				}
			}
			function adoptNativeWidth() {
				try {
					if (window.localStorage.getItem("dsh.widthTier") !== null) return false;
				} catch {
					return false;
				}
				const inherited = readNumber(APP_PREF_KEY);
				if (inherited === null) return false;
				try {
					window.localStorage.setItem(CUSTOM_KEY, String(Math.round(inherited)));
				} catch {}
				const owned = preferenceOwned;
				const written = preferenceWritten;
				applyTier("custom");
				preferenceOwned = owned;
				preferenceWritten = written;
				return true;
			}
			function attach() {
				if (attached || !body()) return;
				if (document.querySelector("[data-shell-overlay]") === null) return;
				attached = true;
				stopWaiting();
				startHintTimer();
				try {
					window.localStorage.removeItem(OLD_KEY);
				} catch {}
				const saved = getSavedTier$1();
				if (saved !== "standard") applyTier(saved);
				else if (!adoptNativeWidth()) emit();
				startHealing();
				const cached = roots.cached();
				if (cached !== null) observeWidthTarget(cached);
			}
			readyTimer = setInterval(attach, 300);
			readyTimeout = window.setTimeout(() => {
				if (attached) return;
				if (readyTimer !== null) {
					clearInterval(readyTimer);
					readyTimer = null;
				}
				slowTimer = setInterval(attach, 2e3);
			}, READY_TIMEOUT_MS);
			window.addEventListener("load", attach);
			const onStorage = (e) => {
				if (!e || e.key !== "dsh.widthTier") return;
				const next = e.newValue;
				if (typeof next !== "string") return;
				const found = TIERS.find((tier) => tier.id === next);
				if (found === void 0) return;
				if (currentTier() === found.id) return;
				applyTier(found.id, false);
			};
			window.addEventListener("storage", onStorage);
			let rootMissing = false;
			let rootRetryDelay = 200;
			let rootRetryTimer = null;
			let healFrame = null;
			let resizeFrame = null;
			let observer = null;
			let fallbackTimer = null;
			let widthObserver = null;
			let observedTarget = null;
			function scheduleFrame(cb) {
				return typeof requestAnimationFrame === "function" ? requestAnimationFrame(cb) : window.setTimeout(cb, 0);
			}
			function cancelFrame(id) {
				if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(id);
				else window.clearTimeout(id);
			}
			function observeWidthTarget(root) {
				if (typeof ResizeObserver === "undefined") return;
				const target = root;
				if (target === observedTarget && widthObserver !== null) return;
				if (widthObserver !== null) {
					widthObserver.disconnect();
					widthObserver = null;
				}
				observedTarget = target;
				widthObserver = new ResizeObserver(() => {
					if (guideActive && guideDragging) return;
					const tier = currentTier();
					if (tier === "standard") return;
					applyContentWidth(tier);
					emit();
				});
				widthObserver.observe(target);
			}
			function scheduleRootRetry() {
				if (rootRetryTimer !== null) return;
				rootRetryTimer = window.setTimeout(() => {
					rootRetryTimer = null;
					const tier = currentTier();
					if (tier === "standard") return;
					const prev = roots.cached();
					const root = roots.find();
					if (root === null) {
						rootRetryDelay = Math.min(rootRetryDelay * 2, ROOT_RETRY_MAX_MS);
						scheduleRootRetry();
					} else {
						rootMissing = false;
						rootRetryDelay = 200;
						if (root !== prev) {
							applyContentWidth(tier);
							emit();
						}
						observeWidthTarget(root);
					}
				}, rootRetryDelay);
			}
			function heal(fromObserver) {
				if (guideActive) updateGuideStyle();
				if (guideActive && guideDragging) return;
				const tier = currentTier();
				if (tier === "standard") return;
				const prev = roots.cached();
				let root;
				if (rootMissing || fromObserver) root = roots.find(false);
				else root = roots.find();
				if (root === null) {
					if (!rootMissing) {
						rootMissing = true;
						rootRetryDelay = 200;
					}
					scheduleRootRetry();
					return;
				}
				if (rootMissing) {
					rootMissing = false;
					rootRetryDelay = 200;
				}
				observeWidthTarget(root);
				if (root !== prev) {
					applyContentWidth(tier);
					emit();
				} else if (!fromObserver) {
					applyContentWidth(tier);
					emit();
				}
			}
			function startHealing() {
				if (typeof MutationObserver !== "undefined") {
					observer = new MutationObserver(() => {
						if (healFrame !== null) return;
						healFrame = scheduleFrame(() => {
							healFrame = null;
							heal(true);
						});
					});
					observer.observe(document.body, {
						subtree: true,
						childList: true,
						attributes: true,
						attributeFilter: ["data-sidebar-collapsed"]
					});
				}
				fallbackTimer = setInterval(() => heal(false), FALLBACK_HEAL_MS);
			}
			const onWindowResize = () => {
				if (resizeFrame !== null) return;
				resizeFrame = scheduleFrame(() => {
					resizeFrame = null;
					if (!(guideActive && guideDragging)) {
						const tier = currentTier();
						if (tier !== "standard") applyContentWidth(tier);
					}
					if (guideActive) guideStyle = computeGuideStyle();
					emit();
				});
			};
			window.addEventListener("resize", onWindowResize);
			const visualViewport = window.visualViewport ?? null;
			if (visualViewport !== null) {
				visualViewport.addEventListener("resize", syncKeyboardInset);
				visualViewport.addEventListener("scroll", syncKeyboardInset);
			}
			syncKeyboardInset();
			snapshot = buildSnapshot();
			const unsubscribeLocale = options.locale.subscribe(() => {
				if (guideActive && !guideDragging && guideMode === "hint") {
					guideText = t("guide.hint");
					announcement = guideText;
				}
				emit();
			});
			attach();
			return {
				source: {
					getSnapshot: () => snapshot,
					subscribe(listener) {
						listeners.add(listener);
						return () => {
							listeners.delete(listener);
						};
					}
				},
				actions,
				dispose() {
					unsubscribeLocale();
					stopWaiting();
					if (fallbackTimer !== null) {
						clearInterval(fallbackTimer);
						fallbackTimer = null;
					}
					if (rootRetryTimer !== null) {
						window.clearTimeout(rootRetryTimer);
						rootRetryTimer = null;
					}
					if (guideHideTimer !== null) {
						window.clearTimeout(guideHideTimer);
						guideHideTimer = null;
					}
					if (hintTimer !== null) {
						window.clearTimeout(hintTimer);
						hintTimer = null;
					}
					if (healFrame !== null) {
						cancelFrame(healFrame);
						healFrame = null;
					}
					if (resizeFrame !== null) {
						cancelFrame(resizeFrame);
						resizeFrame = null;
					}
					if (widthObserver !== null) {
						widthObserver.disconnect();
						widthObserver = null;
						observedTarget = null;
					}
					window.removeEventListener("resize", onWindowResize);
					window.removeEventListener("load", attach);
					window.removeEventListener("storage", onStorage);
					if (visualViewport !== null) {
						visualViewport.removeEventListener("resize", syncKeyboardInset);
						visualViewport.removeEventListener("scroll", syncKeyboardInset);
					}
					body().style.removeProperty(KEYBOARD_INSET_VAR);
					if (observer !== null) observer.disconnect();
					document.removeEventListener("pointerdown", onHandlePointerDown, true);
					document.removeEventListener("pointerup", onHandlePointerUp, true);
					document.removeEventListener("pointercancel", onHandlePointerCancel, true);
					document.removeEventListener("pointermove", onGuidePointerMove, true);
					removeStyles();
					const root = roots.cached();
					if (root !== null) {
						root.style.removeProperty(USER_WIDTH_VAR);
						root.parentElement?.style.removeProperty(USER_WIDTH_VAR);
					}
					if (preferenceOwned) {
						try {
							if (preferenceWritten !== null && window.localStorage.getItem("dsh.conversation.contentWidth") === preferenceWritten) window.localStorage.removeItem(APP_PREF_KEY);
						} catch {}
						preferenceOwned = false;
						preferenceWritten = null;
					}
					if (collapsedByTier) {
						try {
							if (isSidebarCollapsed()) layout.toggleSidebar();
						} catch {}
						collapsedByTier = false;
					}
					guideHandle = null;
					body().removeAttribute(TIER_ATTR);
					body().removeAttribute(GUIDE_ATTR);
					listeners.clear();
				}
			};
		}
		// src/client/locales.ts
		/** Dictionary namespace owned by this plugin. */
		const NS = "width-tiers";
		/**
		* Every shipped dictionary, keyed by the locale id the DSH locale service
		* accepts. The set matches the languages DSH ships (zh, en, ja, es, fr, de,
		* ru, pt); other languages fall back through English.
		*/
		const dictionaries = {
			zh: {
				"settings.width": "对话宽度",
				"settings.description": "选择对话内容的宽度档位，或输入自定义像素宽度；修改会立即应用并记住。",
				"settings.tiers": "宽度档位",
				"settings.customHint": "可设置 {min}–{max}px，按回车或移开焦点后生效。",
				"tier.standard": "标准",
				"tier.medium": "中等",
				"tier.wide": "宽",
				"tier.ultra": "超宽",
				"tier.full": "全宽",
				"tier.full.note": "收起侧栏",
				"tier.custom": "自定义",
				"value.custom.unset": "未设置",
				"custom.width": "自定义宽度",
				"custom.decrease": "减小宽度",
				"custom.increase": "增大宽度",
				"hint.firstRun": "在这里调整对话宽度",
				"guide.hint": "拖拽右侧边缘调整对话宽度",
				"guide.announce": "对话区宽度 {value}",
				"button.aria": "对话区宽度档位：{label}（{value}），点击选择档位",
				"button.title.summary": "对话区宽度档位：{label}（{value}）",
				"button.title.hint": "点击选择：{list}"
			},
			en: {
				"settings.width": "Chat width",
				"settings.description": "Choose a content width tier or enter a custom pixel width; changes apply immediately and are remembered.",
				"settings.tiers": "Width tiers",
				"settings.customHint": "Set {min}–{max}px; press Enter or leave the field to apply.",
				"tier.standard": "Standard",
				"tier.medium": "Medium",
				"tier.wide": "Wide",
				"tier.ultra": "Ultra",
				"tier.full": "Full",
				"tier.full.note": "hide sidebar",
				"tier.custom": "Custom",
				"value.custom.unset": "Not set",
				"custom.width": "Custom width",
				"custom.decrease": "Decrease width",
				"custom.increase": "Increase width",
				"hint.firstRun": "Resize the chat width here",
				"guide.hint": "Drag the right edge to resize",
				"guide.announce": "Chat width {value}",
				"button.aria": "Chat width tier: {label} ({value}). Click to choose a tier.",
				"button.title.summary": "Chat width tier: {label} ({value})",
				"button.title.hint": "Click to choose: {list}"
			},
			ja: {
				"settings.width": "会話の幅",
				"settings.description": "会話内容の幅をプリセットから選ぶか、ピクセル単位で入力します。変更はすぐに反映され、記憶されます。",
				"settings.tiers": "幅プリセット",
				"settings.customHint": "{min}–{max}px で設定できます。Enter キーを押すか、フォーカスを外すと適用されます。",
				"tier.standard": "標準",
				"tier.medium": "中",
				"tier.wide": "ワイド",
				"tier.ultra": "ウルトラワイド",
				"tier.full": "全幅",
				"tier.full.note": "サイドバーを閉じる",
				"tier.custom": "カスタム",
				"value.custom.unset": "未設定",
				"custom.width": "カスタム幅",
				"custom.decrease": "幅を減らす",
				"custom.increase": "幅を増やす",
				"hint.firstRun": "ここで会話幅を調整",
				"guide.hint": "右端をドラッグして会話幅を調整",
				"guide.announce": "会話エリアの幅 {value}",
				"button.aria": "会話エリアの幅設定：{label}（{value}）。クリックして選択",
				"button.title.summary": "会話エリアの幅設定：{label}（{value}）",
				"button.title.hint": "クリックして選択：{list}"
			},
			es: {
				"settings.width": "Ancho del chat",
				"settings.description": "Elige un nivel de ancho del contenido o introduce un ancho personalizado en píxeles; los cambios se aplican al instante y se recuerdan.",
				"settings.tiers": "Niveles de ancho",
				"settings.customHint": "Configura entre {min} y {max}px; pulsa Intro o sal del campo para aplicar.",
				"tier.standard": "Estándar",
				"tier.medium": "Medio",
				"tier.wide": "Ancho",
				"tier.ultra": "Muy ancho",
				"tier.full": "Completo",
				"tier.full.note": "ocultar barra lateral",
				"tier.custom": "Personalizado",
				"value.custom.unset": "Sin definir",
				"custom.width": "Ancho personalizado",
				"custom.decrease": "Reducir ancho",
				"custom.increase": "Aumentar ancho",
				"hint.firstRun": "Ajusta aquí el ancho del chat",
				"guide.hint": "Arrastra el borde derecho para ajustar el ancho",
				"guide.announce": "Ancho del chat {value}",
				"button.aria": "Ancho del área de chat: {label} ({value}). Haz clic para elegir un nivel.",
				"button.title.summary": "Ancho del área de chat: {label} ({value})",
				"button.title.hint": "Haz clic para elegir: {list}"
			},
			fr: {
				"settings.width": "Largeur de la conversation",
				"settings.description": "Choisissez un palier de largeur du contenu ou saisissez une largeur personnalisée en pixels ; les modifications s'appliquent immédiatement et sont mémorisées.",
				"settings.tiers": "Paliers de largeur",
				"settings.customHint": "Valeurs de {min} à {max}px ; appuyez sur Entrée ou quittez le champ pour appliquer.",
				"tier.standard": "Standard",
				"tier.medium": "Moyen",
				"tier.wide": "Large",
				"tier.ultra": "Très large",
				"tier.full": "Pleine largeur",
				"tier.full.note": "masquer la barre latérale",
				"tier.custom": "Personnalisé",
				"value.custom.unset": "Non défini",
				"custom.width": "Largeur personnalisée",
				"custom.decrease": "Réduire la largeur",
				"custom.increase": "Augmenter la largeur",
				"hint.firstRun": "Ajustez ici la largeur du chat",
				"guide.hint": "Faites glisser le bord droit pour ajuster la largeur",
				"guide.announce": "Largeur du chat {value}",
				"button.aria": "Largeur de la zone de chat : {label} ({value}). Cliquez pour choisir un palier.",
				"button.title.summary": "Largeur de la zone de chat : {label} ({value})",
				"button.title.hint": "Cliquez pour choisir : {list}"
			},
			de: {
				"settings.width": "Chatbreite",
				"settings.description": "Wähle eine Breitenstufe für den Chat-Inhalt oder gib eine benutzerdefinierte Breite in Pixeln ein; Änderungen werden sofort übernommen und gespeichert.",
				"settings.tiers": "Breitenstufen",
				"settings.customHint": "Werte von {min} bis {max}px; Enter drücken oder das Feld verlassen, um zu übernehmen.",
				"tier.standard": "Standard",
				"tier.medium": "Mittel",
				"tier.wide": "Breit",
				"tier.ultra": "Sehr breit",
				"tier.full": "Volle Breite",
				"tier.full.note": "Seitenleiste ausblenden",
				"tier.custom": "Benutzerdefiniert",
				"value.custom.unset": "Nicht festgelegt",
				"custom.width": "Benutzerdefinierte Breite",
				"custom.decrease": "Breite verkleinern",
				"custom.increase": "Breite vergrößern",
				"hint.firstRun": "Hier die Chatbreite anpassen",
				"guide.hint": "Rechten Rand ziehen, um die Breite anzupassen",
				"guide.announce": "Chatbreite {value}",
				"button.aria": "Chatbreite: {label} ({value}). Klicken, um eine Stufe zu wählen.",
				"button.title.summary": "Chatbreite: {label} ({value})",
				"button.title.hint": "Klicken zum Auswählen: {list}"
			},
			ru: {
				"settings.width": "Ширина чата",
				"settings.description": "Выберите уровень ширины содержимого чата или введите свою ширину в пикселях; изменения применяются сразу и запоминаются.",
				"settings.tiers": "Уровни ширины",
				"settings.customHint": "Допустимо {min}–{max}px; нажмите Enter или покиньте поле, чтобы применить.",
				"tier.standard": "Стандартная",
				"tier.medium": "Средняя",
				"tier.wide": "Широкая",
				"tier.ultra": "Очень широкая",
				"tier.full": "На всю ширину",
				"tier.full.note": "скрыть боковую панель",
				"tier.custom": "Своя",
				"value.custom.unset": "Не задано",
				"custom.width": "Своя ширина",
				"custom.decrease": "Уменьшить ширину",
				"custom.increase": "Увеличить ширину",
				"hint.firstRun": "Здесь можно изменить ширину чата",
				"guide.hint": "Перетащите правый край, чтобы изменить ширину",
				"guide.announce": "Ширина чата {value}",
				"button.aria": "Ширина области чата: {label} ({value}). Нажмите, чтобы выбрать уровень.",
				"button.title.summary": "Ширина области чата: {label} ({value})",
				"button.title.hint": "Нажмите, чтобы выбрать: {list}"
			},
			pt: {
				"settings.width": "Largura da conversa",
				"settings.description": "Escolha um nível de largura do conteúdo do chat ou informe uma largura personalizada em pixels; as alterações são aplicadas na hora e lembradas.",
				"settings.tiers": "Níveis de largura",
				"settings.customHint": "Configure entre {min} e {max}px; pressione Enter ou saia do campo para aplicar.",
				"tier.standard": "Padrão",
				"tier.medium": "Médio",
				"tier.wide": "Largo",
				"tier.ultra": "Muito largo",
				"tier.full": "Largura total",
				"tier.full.note": "ocultar barra lateral",
				"tier.custom": "Personalizado",
				"value.custom.unset": "Não definido",
				"custom.width": "Largura personalizada",
				"custom.decrease": "Diminuir largura",
				"custom.increase": "Aumentar largura",
				"hint.firstRun": "Ajuste aqui a largura do chat",
				"guide.hint": "Arraste a borda direita para ajustar a largura",
				"guide.announce": "Largura do chat {value}",
				"button.aria": "Largura da área de chat: {label} ({value}). Clique para escolher um nível.",
				"button.title.summary": "Largura da área de chat: {label} ({value})",
				"button.title.hint": "Clique para escolher: {list}"
			}
		};
		// src/client/WidthTierPicker.tsx
		/** How long the selection ring stays on the button. */
		const PULSE_MS = 700;
		/** Six horizontal bars; one per tier, lit up to the selected index. */
		function LevelIcon({ tier }) {
			const index = TIERS.findIndex((candidate) => candidate.id === tier);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 16 16",
				width: "16",
				height: "16",
				"aria-hidden": "true",
				focusable: "false",
				children: [
					3.5,
					5.3,
					7.1,
					8.9,
					10.7,
					12.5
				].map((width, bar) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: 1.5,
					y: .75 + bar * 2.55,
					width,
					height: 1.6,
					rx: .8,
					fill: "currentColor",
					opacity: bar <= index ? 1 : .3
				}, bar))
			});
		}
		/**
		* Floating tier picker and drag guide, mounted in `shell.overlay`.
		*
		* All width state, persistence and native-handle interception live in the
		* controller; this component only renders the snapshot and dispatches
		* actions. Menu focus, Escape/Tab handling, click-away dismissal and the
		* selection ring are view concerns and stay local here.
		* @param props - snapshot hook and controller actions.
		* @returns the button, menu and guide inside one overlay host element.
		*/
		function WidthTierPicker({ usePicker, actions }) {
			const state = usePicker((snapshot) => snapshot);
			const buttonRef = (0, react.useRef)(null);
			const menuRef = (0, react.useRef)(null);
			const wrapperRef = (0, react.useRef)(null);
			const guideRef = (0, react.useRef)(null);
			const stateRef = (0, react.useRef)(state);
			const [pulsing, setPulsing] = (0, react.useState)(false);
			const customDisplay = state.custom.value === null ? "" : String(state.custom.value);
			const [draft, setDraft] = (0, react.useState)(customDisplay);
			const skipBlurCommit = (0, react.useRef)(false);
			const wasMenuOpen = (0, react.useRef)(false);
			(0, react.useLayoutEffect)(() => {
				stateRef.current = state;
			}, [state]);
			(0, react.useEffect)(() => {
				setDraft(customDisplay);
				skipBlurCommit.current = false;
			}, [customDisplay, state.menuOpen]);
			(0, react.useEffect)(() => {
				if (state.pulse === 0) return;
				setPulsing(false);
				const frame = requestAnimationFrame(() => setPulsing(true));
				const timer = window.setTimeout(() => setPulsing(false), PULSE_MS);
				return () => {
					cancelAnimationFrame(frame);
					window.clearTimeout(timer);
				};
			}, [state.pulse]);
			(0, react.useEffect)(() => {
				if (state.menuOpen && !wasMenuOpen.current && menuRef.current !== null) {
					const rows = Array.from(menuRef.current.querySelectorAll("button[data-tier]"));
					(rows.find((row) => row.dataset.tier === state.tier) ?? rows[0])?.focus();
				}
				wasMenuOpen.current = state.menuOpen;
			}, [state.menuOpen, state.tier]);
			(0, react.useEffect)(() => {
				if (state.menuOpen) return;
				const active = document.activeElement;
				if (active !== null && menuRef.current?.contains(active)) buttonRef.current?.focus();
			}, [state.menuOpen]);
			(0, react.useLayoutEffect)(() => {
				if (!state.guide.active) return;
				const width = guideRef.current?.offsetWidth ?? 0;
				if (width > 0) actions.measureGuide(width);
			}, [
				state.guide.active,
				state.guide.text,
				state.guide.mode,
				actions
			]);
			const commitDraft = () => {
				const text = draft.trim();
				if (text === "") {
					setDraft(customDisplay);
					return;
				}
				const value = Number(text);
				if (!Number.isFinite(value)) {
					setDraft(customDisplay);
					return;
				}
				const clamped = Math.min(Math.max(Math.round(value), state.custom.min), state.custom.max);
				setDraft(String(clamped));
				actions.setCustomWidth(clamped);
			};
			(0, react.useEffect)(() => {
				const onDocClick = (event) => {
					const target = event.target;
					if (!(target instanceof Node)) return;
					const current = stateRef.current;
					const inside = wrapperRef.current?.contains(target) ?? false;
					if (current.menuOpen && !inside) actions.closeMenu();
					if (current.guide.active && !current.guide.dragging && !inside && !(target instanceof Element && target.closest("[data-width-handle]") !== null)) actions.cancelGuide();
				};
				const onDocKey = (event) => {
					const current = stateRef.current;
					if (event.key === "Escape") {
						if (current.menuOpen) {
							actions.closeMenu();
							buttonRef.current?.focus();
						}
						if (current.guide.active) actions.cancelGuide();
						return;
					}
					if (!current.menuOpen) return;
					const active = document.activeElement;
					if (active instanceof Element && active.closest(".dshwm-custom") !== null) return;
					const rows = Array.from(menuRef.current?.querySelectorAll("button[data-tier]") ?? []);
					if (rows.length === 0) return;
					const index = active === null ? -1 : rows.indexOf(active);
					let next = -1;
					if (event.key === "ArrowDown") next = index < 0 ? 0 : (index + 1) % rows.length;
					else if (event.key === "ArrowUp") next = index < 0 ? rows.length - 1 : (index - 1 + rows.length) % rows.length;
					else if (event.key === "Home") next = 0;
					else if (event.key === "End") next = rows.length - 1;
					if (next < 0) return;
					event.preventDefault();
					rows[next]?.focus();
				};
				document.addEventListener("click", onDocClick);
				document.addEventListener("keydown", onDocKey);
				return () => {
					document.removeEventListener("click", onDocClick);
					document.removeEventListener("keydown", onDocKey);
				};
			}, [actions]);
			const className = [
				state.button.active ? "active" : "",
				pulsing ? "pulse" : "",
				state.hint.visible ? "hint" : ""
			].filter(Boolean).join(" ");
			const currentCustom = state.custom.value ?? state.custom.base;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: wrapperRef,
				"data-dsh-width-tiers-host": "",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						ref: buttonRef,
						type: "button",
						id: "dsh-wide-toggle",
						"aria-haspopup": "menu",
						"aria-expanded": state.menuOpen,
						"aria-label": state.button.ariaLabel,
						title: state.button.title,
						className: className || void 0,
						onClick: () => actions.toggleMenu(),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LevelIcon, { tier: state.tier })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: menuRef,
						id: "dsh-width-menu",
						role: state.menuOpen ? "menu" : void 0,
						hidden: !state.menuOpen,
						onBlur: (event) => {
							const next = event.relatedTarget;
							if (next instanceof Node && wrapperRef.current?.contains(next)) return;
							if (stateRef.current.menuOpen) actions.closeMenu();
						},
						children: [state.items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"data-tier": item.id,
							tabIndex: -1,
							"aria-checked": item.selected,
							className: item.selected ? "selected" : void 0,
							onClick: () => {
								actions.selectTier(item.id);
								buttonRef.current?.focus();
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dshwm-label",
								children: [item.label, item.note === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dshwm-note",
									children: [" · ", item.note]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshwm-value",
								children: item.value
							})]
						}, item.id)), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshwm-custom",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dshwm-step",
									"data-custom-step": "down",
									"aria-label": state.custom.decreaseLabel,
									disabled: currentCustom <= state.custom.min,
									onClick: () => actions.stepCustomWidth(-state.custom.step),
									children: "−"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "dsh-width-custom-input",
									className: "dshwm-input",
									type: "number",
									inputMode: "numeric",
									min: state.custom.min,
									max: state.custom.max,
									step: state.custom.step,
									"aria-label": state.custom.label,
									placeholder: String(state.custom.base),
									value: draft,
									onChange: (event) => setDraft(event.target.value),
									onKeyDown: (event) => {
										if (event.key === "Enter") {
											event.preventDefault();
											commitDraft();
										} else if (event.key === "Escape" || event.key === "Tab") {
											skipBlurCommit.current = true;
											setDraft(customDisplay);
										}
									},
									onBlur: () => {
										if (skipBlurCommit.current) {
											skipBlurCommit.current = false;
											return;
										}
										commitDraft();
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshwm-unit",
									"aria-hidden": "true",
									children: "px"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dshwm-step",
									"data-custom-step": "up",
									"aria-label": state.custom.increaseLabel,
									disabled: currentCustom >= state.custom.max,
									onClick: () => actions.stepCustomWidth(state.custom.step),
									children: "+"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						id: "dsh-width-hint",
						"aria-hidden": "true",
						hidden: !state.hint.visible,
						children: state.hint.text
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshwt-sr",
						role: "status",
						children: state.guide.announcement
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: guideRef,
						id: "dsh-width-guide",
						"aria-hidden": "true",
						hidden: !state.guide.active,
						"data-mode": state.guide.mode,
						style: state.guide.style,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
							viewBox: "0 0 16 16",
							width: "14",
							height: "14",
							"aria-hidden": "true",
							focusable: "false",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M6 3 2 8l4 5M10 3l4 5-4 5",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: 1.5,
								strokeLinecap: "round",
								strokeLinejoin: "round"
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshwg-text",
							children: state.guide.text
						})]
					})
				]
			});
		}
		// src/client/WidthTierSettings.tsx
		/**
		* 插件设置页的宽度控制卡片：与浮层共用同一个 controller，逻辑只负责把快照
		* 渲染成档位选择、自定义宽度步进器，并把用户操作回传给 controller。
		* @param props - 快照 hook、controller actions 与插槽注入的 `t`。
		* @returns 设置页卡片。
		*/
		function WidthTierSettings({ usePicker, actions, t }) {
			const state = usePicker((snapshot) => snapshot);
			const headingId = (0, react.useId)();
			const tiersLabelId = (0, react.useId)();
			const inputId = (0, react.useId)();
			const hintId = (0, react.useId)();
			const inputRef = (0, react.useRef)(null);
			const customValue = state.custom.value;
			const [draft, setDraft] = (0, react.useState)(customValue === null ? "" : String(customValue));
			(0, react.useEffect)(() => {
				setDraft(customValue === null ? "" : String(customValue));
			}, [customValue]);
			const resetDraft = () => {
				setDraft(customValue === null ? "" : String(customValue));
			};
			const commitWidth = () => {
				const value = Number(draft);
				if (draft.trim() === "" || !Number.isFinite(value)) {
					resetDraft();
					return;
				}
				const width = Math.min(state.custom.max, Math.max(state.custom.min, Math.round(value)));
				setDraft(String(width));
				actions.setCustomWidth(width);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dshwt-settings",
				"aria-labelledby": headingId,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dshwt-settings-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshwt-settings-mark",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 16 16",
								width: "17",
								height: "17",
								fill: "none",
								focusable: "false",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
									fill: "currentColor",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
											x: "1.8",
											y: "2.9",
											width: "4.2",
											height: "1.7",
											rx: ".85",
											opacity: ".55"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
											x: "1.8",
											y: "6.05",
											width: "6.2",
											height: "1.7",
											rx: ".85",
											opacity: ".72"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
											x: "1.8",
											y: "9.2",
											width: "8.2",
											height: "1.7",
											rx: ".85",
											opacity: ".88"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
											x: "1.8",
											y: "12.35",
											width: "10.2",
											height: "1.7",
											rx: ".85"
										})
									]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
									x: "13.8",
									y: "3.2",
									width: "1.2",
									height: "9.6",
									rx: ".6",
									fill: "currentColor",
									opacity: ".9"
								})]
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshwt-settings-headText",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								id: headingId,
								className: "dshwt-settings-title",
								children: t("settings.width")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshwt-settings-desc",
								children: t("settings.description")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshwt-settings-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshwt-settings-label",
							id: tiersLabelId,
							children: t("settings.tiers")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshwt-settings-tiers",
							role: "group",
							"aria-labelledby": tiersLabelId,
							children: state.items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dshwt-tier",
								"aria-pressed": item.selected,
								onClick: () => {
									if (item.id !== "custom") {
										actions.selectTier(item.id);
										return;
									}
									if (customValue === null) inputRef.current?.focus();
									else actions.selectTier("custom");
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshwt-tier-label",
										children: item.label
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshwt-tier-value",
										children: item.value
									}),
									item.note ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshwt-tier-note",
										children: item.note
									}) : null
								]
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshwt-settings-custom",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: "dshwt-settings-label",
								htmlFor: inputId,
								children: state.custom.label
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshwt-stepper",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dshwt-step",
										"aria-label": state.custom.decreaseLabel,
										disabled: customValue === null || customValue <= state.custom.min,
										onClick: () => actions.stepCustomWidth(-state.custom.step),
										children: "−"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dshwt-stepper-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											ref: inputRef,
											id: inputId,
											type: "number",
											min: state.custom.min,
											max: state.custom.max,
											step: state.custom.step,
											value: draft,
											placeholder: t("value.custom.unset"),
											"aria-describedby": hintId,
											onChange: (event) => setDraft(event.target.value),
											onBlur: commitWidth,
											onKeyDown: (event) => {
												if (event.key === "Enter") {
													event.preventDefault();
													commitWidth();
												}
												if (event.key === "Escape") resetDraft();
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshwt-stepper-unit",
											"aria-hidden": "true",
											children: "px"
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dshwt-step",
										"aria-label": state.custom.increaseLabel,
										disabled: customValue === null || customValue >= state.custom.max,
										onClick: () => actions.stepCustomWidth(state.custom.step),
										children: "+"
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshwt-settings-hint",
								id: hintId,
								children: t("settings.customHint", {
									min: String(state.custom.min),
									max: String(state.custom.max)
								})
							})
						]
					})
				]
			});
		}
		// src/client/index.ts
		/** 包名，同时是插件设置页（`plugins.bundle.config`）的 bundle key。 */
		const PACKAGE_NAME = "dsh-width-tiers";
		/** Services required by the browser bundle. */
		const inject = [
			"slots",
			"layout",
			"locale"
		];
		/**
		* Client plugin body: register the dictionaries, start the width-tier
		* controller, then contribute the floating picker and the plugin settings
		* card. The controller owns the width axis and persistence; each slot entry
		* owns only its own render lifetime.
		* @param ctx - client root context (slots + layout + locale injected).
		*/
		function apply(ctx) {
			ctx.effect(() => {
				const disposers = Object.entries(dictionaries).map(([locale, dictionary]) => ctx.locale.register(NS, locale, dictionary));
				return () => {
					for (const dispose of disposers) dispose();
				};
			}, "dsh-width-tiers: dictionaries");
			const t = ctx.locale.bind(NS);
			const controller = createWidthTiers({
				layout: ctx.layout,
				locale: ctx.locale,
				t
			});
			ctx.effect(() => () => controller.dispose(), "dsh-width-tiers: controller");
			const injected = {
				hooks: { picker: controller.source },
				actions: controller.actions
			};
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "width-tiers",
				order: 100,
				locale: NS,
				inject: () => injected
			}, WidthTierPicker));
			ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
				name: "plugins.bundle.config",
				key: PACKAGE_NAME,
				locale: NS,
				inject: () => injected
			}, WidthTierSettings));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
