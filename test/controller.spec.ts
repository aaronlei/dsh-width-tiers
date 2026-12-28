// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	createWidthTiers,
	type WidthTiersController,
} from "../src/client/controller.ts";
import {
	APP_PREF_KEY,
	CUSTOM_KEY,
	FIRST_RUN_HINT_MS,
	GUIDE_ATTR,
	HINT_KEY,
	KEY,
	TIER_ATTR,
} from "../src/client/constants.ts";
import { en, zh, type CopyKey } from "../src/client/locales.ts";

let controller: WidthTiersController | undefined;
let root: HTMLElement;
let column: HTMLElement;
let frame: HTMLElement;
let handle: HTMLElement;
let sidebarCollapsed = false;
let toggleCalls = 0;
let resizeCallback: ResizeObserverCallback | null = null;
let localeListeners: Set<() => void>;
let activeLocale: "zh" | "en" = "zh";

/** Translate from the active test locale. */
function t(key: CopyKey, values?: Record<string, string>): string {
	let text: string = (activeLocale === "en" ? en : zh)[key] ?? key;
	if (values) {
		text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
			name in values ? String(values[name]) : match,
		);
	}
	return text;
}

/** Create the controller against the current test DOM. */
function makeController(): WidthTiersController {
	controller = createWidthTiers({
		layout: {
			toggleSidebar(): void {
				toggleCalls += 1;
				sidebarCollapsed = !sidebarCollapsed;
				if (sidebarCollapsed) frame.setAttribute("data-sidebar-collapsed", "");
				else frame.removeAttribute("data-sidebar-collapsed");
			},
		},
		locale: {
			subscribe(listener: () => void): () => void {
				localeListeners.add(listener);
				return () => {
					localeListeners.delete(listener);
				};
			},
		},
		t,
	});
	return controller;
}

beforeEach(() => {
	localStorage.clear();
	document.head.innerHTML = "";
	document.body.innerHTML = "";
	activeLocale = "zh";
	sidebarCollapsed = false;
	toggleCalls = 0;
	resizeCallback = null;
	document.body.removeAttribute("style");
	Object.defineProperty(window, "innerHeight", { configurable: true, value: 768 });
	Object.defineProperty(window, "visualViewport", { configurable: true, value: undefined });
	localeListeners = new Set();

	const overlay = document.createElement("div");
	overlay.setAttribute("data-shell-overlay", "");
	document.body.appendChild(overlay);

	frame = document.createElement("div");
	document.body.appendChild(frame);

	column = document.createElement("div");
	root = document.createElement("div");
	root.setAttribute("data-conversation-content", "");
	Object.defineProperty(root, "offsetWidth", { configurable: true, value: 2000 });
	column.appendChild(root);
	document.body.appendChild(column);

	handle = document.createElement("div");
	handle.setAttribute("data-width-handle", "right");
	handle.getBoundingClientRect = () => ({
		x: 800,
		y: 100,
		width: 8,
		height: 300,
		top: 100,
		right: 808,
		bottom: 400,
		left: 800,
		toJSON: () => ({}),
	}) as DOMRect;
	document.body.appendChild(handle);

	const original = window.getComputedStyle.bind(window);
	vi.spyOn(window, "getComputedStyle").mockImplementation((element: Element) => {
		if (element === root) {
			return {
				getPropertyValue: (name: string) =>
					name === "--dsh-chat-content-width" ? "748px" : "",
			} as unknown as CSSStyleDeclaration;
		}
		return original(element);
	});

	class ResizeObserverStub {
		constructor(callback: ResizeObserverCallback) {
			resizeCallback = callback;
		}
		observe(): void {}
		disconnect(): void {
			resizeCallback = null;
		}
	}
	vi.stubGlobal("ResizeObserver", ResizeObserverStub as unknown as typeof ResizeObserver);
});

afterEach(() => {
	controller?.dispose();
	controller = undefined;
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	document.body.innerHTML = "";
	document.head.innerHTML = "";
	localStorage.clear();
});

describe("width tiers controller", () => {
	it("restores the saved tier and writes the app width axis", () => {
		localStorage.setItem(KEY, "wide");
		const c = makeController();
		const state = c.source.getSnapshot();

		expect(state.tier).toBe("wide");
		expect(state.menuOpen).toBe(false);
		expect(state.items.find((item) => item.id === "wide")?.selected).toBe(true);
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1280px");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1280");
		expect(document.body.getAttribute(TIER_ATTR)).toBe("wide");
		expect(sidebarCollapsed).toBe(false);
	});

	it("applies a fixed tier and mirrors the unclamped target", () => {
		const c = makeController();
		c.actions.selectTier("medium");
		const state = c.source.getSnapshot();

		expect(state.tier).toBe("medium");
		expect(state.menuOpen).toBe(false);
		expect(state.pulse).toBeGreaterThan(0);
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1120px");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1120");
		expect(localStorage.getItem(KEY)).toBe("medium");
	});

	it("clears the persisted width preference for standard while the conversation is unmounted", () => {
		const c = makeController();
		c.actions.selectTier("medium");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1120px");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1120");

		/* 插件设置页打开时 main 只渲染 plugins 这个 keyed entry，会话根已卸载。 */
		root.remove();

		c.actions.selectTier("standard");
		expect(localStorage.getItem(KEY)).toBe("standard");
		expect(localStorage.getItem(APP_PREF_KEY)).toBeNull();
		expect(document.body.getAttribute(TIER_ATTR)).toBe("standard");
	});

	it("persists root-independent width preferences while the conversation is unmounted", () => {
		const c = makeController();
		root.remove();

		c.actions.selectTier("wide");
		expect(localStorage.getItem(KEY)).toBe("wide");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1280");

		c.actions.setCustomWidth(1000);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1000");
		expect(localStorage.getItem(KEY)).toBe("custom");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1000");
	});

	it("publishes the width on the element that resolves it, not its parent", () => {
		/* DSH 0.2.3 registers `--dsh-chat-user-width` with `inherits: false`, so a
		 * value on the parent never reaches the `var()` that resolves the
		 * transcript width; writing there silently kept the app default. */
		const c = makeController();
		c.actions.selectTier("wide");

		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1280px");
		expect(column.style.getPropertyValue("--dsh-chat-user-width")).toBe("");
	});

	it("follows the current width when the tier is picked before any resize", () => {
		/* Selecting a fixed tier must land on the width axis immediately: nothing
		 * about it changes the column, so no app-side republish follows. */
		const c = makeController();
		c.actions.selectTier("ultra");

		expect(c.source.getSnapshot().button.value).toBe("1400px");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1400px");
		expect(resizeCallback).not.toBeNull();
	});

	it("reads a width an older client published on the parent", () => {
		/* Clients before 0.2.3 published on `root.parentElement`, where the
		 * property still inherited. A drag recorded there must stay readable. */
		column.style.setProperty("--dsh-chat-user-width", "1000px");

		const c = makeController();
		c.actions.selectTier("custom");
		handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
		handle.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));

		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1000");
	});

	it("collapses the sidebar for full and restores it for standard", () => {
		const c = makeController();

		c.actions.selectTier("full");
		expect(sidebarCollapsed).toBe(true);
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1824px");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1824");

		c.actions.selectTier("standard");
		expect(sidebarCollapsed).toBe(false);
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("");
		expect(localStorage.getItem(APP_PREF_KEY)).toBeNull();
		expect(c.source.getSnapshot().tier).toBe("standard");
	});

	it("opens the first-use custom guide and restores the previous tier on cancel", () => {
		const c = makeController();
		c.actions.selectTier("custom");

		let state = c.source.getSnapshot();
		expect(state.tier).toBe("custom");
		expect(state.guide.active).toBe(true);
		expect(state.guide.dragging).toBe(false);
		expect(state.guide.mode).toBe("hint");
		expect(state.guide.text).toBe(zh["guide.hint"]);
		expect(document.body.getAttribute(GUIDE_ATTR)).toBe("custom");

		c.actions.cancelGuide();
		state = c.source.getSnapshot();
		expect(state.guide.active).toBe(false);
		expect(state.tier).toBe("standard");
		expect(document.body.getAttribute(GUIDE_ATTR)).toBeNull();
	});

	it("records a native drag as the custom width", () => {
		const c = makeController();
		handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));

		let state = c.source.getSnapshot();
		expect(state.tier).toBe("custom");
		expect(state.guide.active).toBe(true);
		expect(state.guide.dragging).toBe(true);
		expect(localStorage.getItem(KEY)).toBe("custom");

		root.style.setProperty("--dsh-chat-user-width", "1100px");
		handle.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));

		state = c.source.getSnapshot();
		expect(state.guide.dragging).toBe(false);
		expect(state.guide.mode).toBe("live");
		expect(state.guide.text).toBe("1100px");
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1100");
		expect(state.items.find((item) => item.id === "custom")?.value).toBe("1100px");
	});

	it("sets an exact custom width from the menu editor while keeping it open", () => {
		const c = makeController();
		c.actions.toggleMenu();
		c.actions.setCustomWidth(1000);
		const state = c.source.getSnapshot();

		expect(state.tier).toBe("custom");
		expect(state.menuOpen).toBe(true);
		expect(state.guide.active).toBe(false);
		expect(state.items.find((item) => item.id === "custom")?.value).toBe("1000px");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1000px");
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1000");
		expect(localStorage.getItem(KEY)).toBe("custom");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1000");
	});

	it("clamps an edited custom width to the live column range", () => {
		const c = makeController();
		c.actions.setCustomWidth(50);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("640");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("640px");

		c.actions.setCustomWidth(9999);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1824");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1824px");
	});

	it("steps the custom width from the current width before any custom value", () => {
		const c = makeController();
		/* The root resolves 748px through the mocked computed style. */
		c.actions.stepCustomWidth(10);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("758");
		expect(c.source.getSnapshot().tier).toBe("custom");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("758px");

		c.actions.stepCustomWidth(10);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("768");
	});

	it("steps from the recorded custom width", () => {
		localStorage.setItem(CUSTOM_KEY, "1000");
		const c = makeController();
		c.actions.stepCustomWidth(-10);
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("990");
		expect(localStorage.getItem(KEY)).toBe("custom");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("990px");
	});

	it("ends a pending first-use custom guide when an exact width is set", () => {
		const c = makeController();
		c.actions.selectTier("custom");
		expect(c.source.getSnapshot().guide.active).toBe(true);
		c.actions.setCustomWidth(1000);
		const state = c.source.getSnapshot();
		expect(state.guide.active).toBe(false);
		expect(state.tier).toBe("custom");
		expect(document.body.getAttribute(GUIDE_ATTR)).toBeNull();
	});

	it("shows the first-run hint once and records the dismissal", () => {
		const c = makeController();
		let state = c.source.getSnapshot();
		expect(state.hint.visible).toBe(true);
		expect(state.hint.text).toBe(zh["hint.firstRun"]);

		c.actions.toggleMenu();
		state = c.source.getSnapshot();
		expect(state.hint.visible).toBe(false);
		expect(localStorage.getItem(HINT_KEY)).toBe("1");

		c.dispose();
		controller = undefined;
		const again = makeController();
		expect(again.source.getSnapshot().hint.visible).toBe(false);
	});

	it("does not show the first-run hint when a tier was already saved", () => {
		localStorage.setItem(KEY, "standard");
		const c = makeController();
		expect(c.source.getSnapshot().hint.visible).toBe(false);
	});

	it("dismisses the first-run hint after its timeout", () => {
		vi.useFakeTimers();
		try {
			const c = makeController();
			expect(c.source.getSnapshot().hint.visible).toBe(true);
			vi.advanceTimersByTime(FIRST_RUN_HINT_MS);
			expect(c.source.getSnapshot().hint.visible).toBe(false);
			expect(localStorage.getItem(HINT_KEY)).toBe("1");
		} finally {
			vi.useRealTimers();
		}
	});

	it("ends the guide on pointercancel", () => {
		const c = makeController();
		handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
		handle.dispatchEvent(new MouseEvent("pointercancel", { bubbles: true }));

		const state = c.source.getSnapshot();
		expect(state.guide.active).toBe(false);
		expect(document.body.getAttribute(GUIDE_ATTR)).toBeNull();
		expect(state.tier).toBe("custom");
	});

	it("adopts a tier written by another tab", () => {
		const c = makeController();
		window.dispatchEvent(new StorageEvent("storage", { key: KEY, newValue: "ultra" }));

		expect(c.source.getSnapshot().tier).toBe("ultra");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1400px");
		expect(localStorage.getItem(APP_PREF_KEY)).toBe("1400");
	});

	it("re-renders labels when the app language changes", () => {
		const c = makeController();
		activeLocale = "en";
		for (const listener of localeListeners) listener();

		const state = c.source.getSnapshot();
		expect(state.items[0]?.label).toBe("Standard");
		expect(state.button.ariaLabel).toContain("Chat width tier");
	});

	it("follows the column width while full is selected", () => {
		localStorage.setItem(KEY, "full");
		const c = makeController();
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1824px");

		Object.defineProperty(root, "offsetWidth", { configurable: true, value: 1600 });
		resizeCallback?.([], {} as ResizeObserver);
		expect(c.source.getSnapshot().tier).toBe("full");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1424px");
	});

	it("does not pin a zero-layout root to the clamp floor", () => {
		Object.defineProperty(root, "offsetWidth", { configurable: true, value: 0 });
		localStorage.setItem(KEY, "full");
		const c = makeController();

		expect(c.source.getSnapshot().tier).toBe("full");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("");
		expect(localStorage.getItem(APP_PREF_KEY)).toBeNull();
	});

	it("adopts a native width preference from before installation as custom", () => {
		localStorage.setItem(APP_PREF_KEY, "1000");
		const c = makeController();
		const state = c.source.getSnapshot();

		expect(state.tier).toBe("custom");
		expect(state.button.active).toBe(true);
		expect(state.items.find((item) => item.id === "custom")?.value).toBe("1000px");
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("1000px");
		expect(localStorage.getItem(KEY)).toBe("custom");
		expect(localStorage.getItem(CUSTOM_KEY)).toBe("1000");
	});

	it("closes an open menu when a native drag starts", () => {
		const c = makeController();
		c.actions.toggleMenu();
		expect(c.source.getSnapshot().menuOpen).toBe(true);

		handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));

		const state = c.source.getSnapshot();
		expect(state.menuOpen).toBe(false);
		expect(state.guide.active).toBe(true);
		expect(state.guide.announcement).toBe("");
	});

	it("announces the first-use hint and the settled width", () => {
		const c = makeController();
		c.actions.selectTier("custom");
		expect(c.source.getSnapshot().guide.announcement).toBe(zh["guide.hint"]);

		handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
		expect(c.source.getSnapshot().guide.announcement).toBe("");

		root.style.setProperty("--dsh-chat-user-width", "1000px");
		handle.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));

		expect(c.source.getSnapshot().guide.announcement).toBe(
			zh["guide.announce"].replace("{value}", "1000px"),
		);
	});

	it("opens and closes the menu through actions", () => {
		const c = makeController();
		c.actions.toggleMenu();
		expect(c.source.getSnapshot().menuOpen).toBe(true);
		c.actions.closeMenu();
		expect(c.source.getSnapshot().menuOpen).toBe(false);

		c.actions.toggleMenu();
		c.actions.selectTier("medium");
		expect(c.source.getSnapshot().menuOpen).toBe(false);
	});

	it("keeps fixed menu rows nominal and reports the clamp on the button", () => {
		Object.defineProperty(root, "offsetWidth", { configurable: true, value: 800 });
		const c = makeController();
		let state = c.source.getSnapshot();

		expect(state.items.find((item) => item.id === "medium")?.value).toBe("1120px");
		expect(state.items.find((item) => item.id === "wide")?.value).toBe("1280px");
		expect(state.items.find((item) => item.id === "ultra")?.value).toBe("1400px");

		c.actions.selectTier("medium");
		state = c.source.getSnapshot();
		expect(state.button.value).toBe("640px");
		expect(state.items.find((item) => item.id === "medium")?.value).toBe("1120px");
		expect(state.items.find((item) => item.id === "wide")?.value).toBe("1280px");
	});

	it("keeps fixed tier definitions stable when full changes the column", () => {
		const c = makeController();
		const before = c.source.getSnapshot().items;

		c.actions.selectTier("full");
		const after = c.source.getSnapshot().items;

		for (const id of ["medium", "wide", "ultra"] as const) {
			expect(after.find((item) => item.id === id)?.value).toBe(
				before.find((item) => item.id === id)?.value,
			);
			expect(after.find((item) => item.id === id)?.value).toBe(
				{ medium: "1120px", wide: "1280px", ultra: "1400px" }[id],
			);
		}
		expect(after.find((item) => item.id === "full")?.note).toBe(zh["tier.full.note"]);
	});

	it("collapses an open narrow-screen drawer for full and restores it", () => {
		frame.setAttribute("data-sidebar-drawer", "");
		const c = makeController();

		c.actions.selectTier("full");
		expect(toggleCalls).toBe(1);
		expect(sidebarCollapsed).toBe(true);

		c.actions.selectTier("standard");
		expect(toggleCalls).toBe(2);
		expect(sidebarCollapsed).toBe(false);
	});

	it("does not toggle a drawer the plugin did not collapse", () => {
		frame.setAttribute("data-sidebar-drawer", "");
		frame.setAttribute("data-sidebar-collapsed", "");
		sidebarCollapsed = true;
		const c = makeController();

		c.actions.selectTier("full");
		expect(toggleCalls).toBe(0);

		c.actions.selectTier("standard");
		expect(toggleCalls).toBe(0);
	});

	it("publishes the on-screen-keyboard inset and clears it on dispose", () => {
		const listeners = new Set<() => void>();
		const viewport = {
			height: 500,
			offsetTop: 0,
			width: 1200,
			addEventListener(_type: string, listener: () => void): void {
				listeners.add(listener);
			},
			removeEventListener(_type: string, listener: () => void): void {
				listeners.delete(listener);
			},
		};
		Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });

		const c = makeController();
		expect(document.body.style.getPropertyValue("--dsh-width-keyboard-inset")).toBe("268px");

		viewport.height = 600;
		for (const listener of listeners) listener();
		expect(document.body.style.getPropertyValue("--dsh-width-keyboard-inset")).toBe("168px");

		c.dispose();
		controller = undefined;
		expect(listeners.size).toBe(0);
		expect(document.body.style.getPropertyValue("--dsh-width-keyboard-inset")).toBe("");
	});

	it("disposes every owned resource", () => {
		localStorage.setItem(KEY, "full");
		const c = makeController();
		expect(sidebarCollapsed).toBe(true);

		c.dispose();
		controller = undefined;
		expect(sidebarCollapsed).toBe(false);
		expect(root.style.getPropertyValue("--dsh-chat-user-width")).toBe("");
		expect(localStorage.getItem(APP_PREF_KEY)).toBeNull();
		expect(document.body.getAttribute(TIER_ATTR)).toBeNull();
		expect(document.querySelector('style[data-plugin="dsh-width-tiers"]')).toBeNull();
	});
});
