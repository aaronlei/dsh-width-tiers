import { describe, expect, it, vi } from "vitest";
import { apply } from "../src/client/index.ts";
import { WidthTierPicker } from "../src/client/WidthTierPicker.tsx";
import { WidthTierSettings } from "../src/client/WidthTierSettings.tsx";

const mock = vi.hoisted(() => {
	const dispose = vi.fn();
	const source = { getSnapshot: vi.fn(), subscribe: vi.fn(() => () => {}) };
	const actions = {
		toggleMenu: vi.fn(),
		closeMenu: vi.fn(),
		selectTier: vi.fn(),
		setCustomWidth: vi.fn(),
		stepCustomWidth: vi.fn(),
		cancelGuide: vi.fn(),
		measureGuide: vi.fn(),
	};
	return { dispose, source, actions };
});

vi.mock("../src/client/controller.ts", () => ({
	createWidthTiers: () => ({ source: mock.source, actions: mock.actions, dispose: mock.dispose }),
}));

interface Registration {
	name: string;
	id?: string;
	key?: string;
	order?: number;
	locale?: string;
	inject?: () => unknown;
}

describe("client entry", () => {
	it("registers the floating picker and the settings card with one shared inject face", () => {
		const slots: string[] = [];
		const registrations: { options: Registration; component: unknown }[] = [];
		const register = vi.fn((options: Registration, component: unknown) => {
			registrations.push({ options, component });
			return () => {};
		});
		const dictionaryDisposers: (() => void)[] = [];
		const registerLocale = vi.fn(() => {
			const dispose = vi.fn();
			dictionaryDisposers.push(dispose);
			return dispose;
		});
		const effectCleanups: (() => void)[] = [];
		const ctx = {
			layout: { toggleSidebar() {} },
			locale: {
				register: registerLocale,
				bind: () => (key: string) => key,
				subscribe: () => () => {},
			},
			effect(fn: () => void | (() => void), _label?: string) {
				const cleanup = fn();
				if (typeof cleanup === "function") effectCleanups.push(cleanup);
			},
			slots: {
				inject(name: string, callback: () => unknown) {
					slots.push(name);
					callback();
				},
				register,
			},
		};
		apply(ctx as unknown as Parameters<typeof apply>[0]);

		expect(slots).toEqual(["shell.overlay", "plugins.bundle.config"]);
		expect(register).toHaveBeenCalledTimes(2);
		expect(registrations[0]?.options).toMatchObject({
			name: "shell.overlay",
			id: "width-tiers",
			order: 100,
			locale: "width-tiers",
		});
		expect(registrations[0]?.component).toBe(WidthTierPicker);
		expect(registrations[1]?.options).toMatchObject({
			name: "plugins.bundle.config",
			key: "dsh-width-tiers",
			locale: "width-tiers",
		});
		expect(registrations[1]?.component).toBe(WidthTierSettings);

		const overlayInjected = registrations[0]?.options.inject?.() as {
			hooks: { picker: unknown };
			actions: unknown;
		};
		const settingsInjected = registrations[1]?.options.inject?.() as {
			hooks: { picker: unknown };
			actions: unknown;
		};
		expect(settingsInjected).toBe(overlayInjected);
		expect(overlayInjected.hooks.picker).toBe(mock.source);
		expect(overlayInjected.actions).toBe(mock.actions);
		expect(registerLocale).toHaveBeenCalledTimes(8);

		for (const cleanup of effectCleanups) cleanup();
		expect(mock.dispose).toHaveBeenCalledTimes(1);
		for (const dispose of dictionaryDisposers) {
			expect(dispose).toHaveBeenCalledTimes(1);
		}
	});
});
