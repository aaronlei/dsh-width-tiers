import {
	createWidthTiers,
	type LayoutService,
	type LocaleSubscription,
} from "./controller.ts";
import { dictionaries, NS, type TFunction } from "./locales.ts";
import type { PickerActions, PickerSource } from "./picker-state.ts";
import { WidthTierPicker } from "./WidthTierPicker.tsx";
import { WidthTierSettings } from "./WidthTierSettings.tsx";

/** 包名，同时是插件设置页（`plugins.bundle.config`）的 bundle key。 */
const PACKAGE_NAME = "dsh-width-tiers";

/** Locale service surface the plugin entry needs: registration plus wakeups. */
interface LocaleService extends LocaleSubscription {
	register(namespace: string, locale: string, dictionary: Record<string, string>): () => void;
	bind(namespace: string): (key: string, values?: Record<string, string>) => string;
}

/** Values the renderer turns into the picker/settings props. */
interface Injected {
	hooks: { picker: PickerSource };
	actions: PickerActions;
}

/** One `shell.overlay` registration; the renderer derives component props. */
interface OverlayRegistration {
	name: string;
	id: string;
	order?: number;
	locale?: string;
	inject?: () => Injected;
}

/** 插件设置页注册；keyed 插槽的 key 是 bundle 的包名。 */
interface SettingsRegistration {
	name: string;
	key: string;
	locale?: string;
	inject?: () => Injected;
}

/** Slot service slice the plugin entry needs. */
interface SlotsService {
	inject(name: string, callback: () => unknown): void;
	register(options: OverlayRegistration, component: typeof WidthTierPicker): () => void;
	register(options: SettingsRegistration, component: typeof WidthTierSettings): () => void;
}

/** Cordis client context surface used by this plugin. */
interface ClientContext {
	layout: LayoutService;
	locale: LocaleService;
	slots: SlotsService;
	effect(effect: () => void | (() => void), label?: string): void;
}

/** Services required by the browser bundle. */
export const inject = ["slots", "layout", "locale"];

/**
 * Client plugin body: register the dictionaries, start the width-tier
 * controller, then contribute the floating picker and the plugin settings
 * card. The controller owns the width axis and persistence; each slot entry
 * owns only its own render lifetime.
 * @param ctx - client root context (slots + layout + locale injected).
 */
export function apply(ctx: ClientContext): void {
	ctx.effect(() => {
		const disposers = Object.entries(dictionaries).map(([locale, dictionary]) =>
			ctx.locale.register(NS, locale, dictionary),
		);
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, "dsh-width-tiers: dictionaries");
	const t = ctx.locale.bind(NS) as TFunction;
	const controller = createWidthTiers({
		layout: ctx.layout,
		locale: ctx.locale,
		t,
	});
	ctx.effect(
		() => () => controller.dispose(),
		"dsh-width-tiers: controller",
	);

	/* 两处入口共用同一个注入面：渲染器按它缓存 hook 绑定，每次新建对象只会
	 * 增加缓存失效。标题等随语言变化的文本由插槽的 `t` seat 提供，不在这里
	 * 固化（该注入面只计算一次）。 */
	const injected: Injected = {
		hooks: { picker: controller.source },
		actions: controller.actions,
	};
	/* 浮层是既有入口：会话内随时可调宽度的唯一位置，不要移除。 */
	ctx.slots.inject("shell.overlay", () =>
		ctx.slots.register(
			{
				name: "shell.overlay",
				id: "width-tiers",
				order: 100,
				locale: NS,
				inject: () => injected,
			},
			WidthTierPicker,
		),
	);
	/* 设置页是新增入口：在插件详情的「设置」标签内再提供一份完整控制项。 */
	ctx.slots.inject("plugins.bundle.config", () =>
		ctx.slots.register(
			{
				name: "plugins.bundle.config",
				key: PACKAGE_NAME,
				locale: NS,
				inject: () => injected,
			},
			WidthTierSettings,
		),
	);
}
