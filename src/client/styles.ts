/**
 * Button + menu styles. Theme variables keep the picker in the app's light /
 * dark palettes; every selector is scoped to this plugin's own ids and classes.
 */
/* 设置页卡片：沿用宿主 `--dsw-*` token，品牌色与圆角风格对齐同作者的
 * dsh-prompt-scope 插件；所有选择器限定在 `.dshwt-settings` 内。 */
const settingsCss = `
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
`;

const css = [
	settingsCss,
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
	/* The narrow-screen sidebar is a drawer with a mask above `shell.overlay`;
	 * the picker would stay visible but unclickable underneath it, so hide the
	 * whole surface while the drawer is open. */
	"body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-wide-toggle,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-menu,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-hint,body:has([data-sidebar-drawer]:not([data-sidebar-collapsed])) #dsh-width-guide{opacity:0;visibility:hidden;pointer-events:none}",
].join("");

/**
 * Install the plugin stylesheet and return its removal disposer.
 * @returns removes the owned style element from the document head.
 */
export function installStyles(): () => void {
	const styleTag = document.createElement("style");
	styleTag.dataset.plugin = "dsh-width-tiers";
	styleTag.textContent = css;
	document.head.appendChild(styleTag);
	return () => {
		if (styleTag.parentNode) styleTag.parentNode.removeChild(styleTag);
	};
}
