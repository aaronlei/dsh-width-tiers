/**
 * Button + menu styles. Theme variables keep the picker in the app's light /
 * dark palettes; every selector is scoped to this plugin's own ids and classes.
 */
const css = [
	".dshwt-settings{margin:0;padding:16px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;color:var(--dsw-alias-label-primary)}",
	".dshwt-settings-tiers{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.dshwt-settings button{padding:8px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-specific-menu);color:inherit;font:inherit;cursor:pointer}.dshwt-settings button[aria-pressed=true]{border-color:var(--dsw-alias-label-primary)}.dshwt-settings button:disabled{opacity:.5;cursor:default}",
	".dshwt-settings-custom{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.dshwt-settings-custom input{width:100px;padding:8px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-specific-menu);color:inherit;font:inherit}",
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
