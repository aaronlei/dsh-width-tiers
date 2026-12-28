import { expect, it, vi } from "vitest";
import { apply } from "../src/client/index.ts";

vi.mock("../src/client/controller.ts", () => ({
	createWidthTiers: () => ({ source: {}, actions: {}, dispose: vi.fn() }),
}));

it("registers width controls only on the plugin settings page", () => {
	const slots: string[] = [];
	const register = vi.fn((_options: { key?: string }, _component: unknown) => () => {});
	apply({
		layout: { toggleSidebar() {} },
		locale: {
			register: () => () => {},
			bind: () => (key) => key,
			subscribe: () => () => {},
		},
		effect() {},
		slots: {
			inject(name, callback) { slots.push(name); callback(); },
			register,
		},
	});
	expect(slots).toEqual(["plugins.bundle.config"]);
	expect(register).toHaveBeenCalledTimes(1);
	expect(register.mock.calls[0]?.[0]).toMatchObject({ key: "dsh-width-tiers" });
});
