import { useEffect, useId, useRef, useState } from "react";
import type { WidthTierPickerProps } from "./WidthTierPicker.tsx";
import type { TFunction } from "./locales.ts";

/** Props the slot renderer derives for the plugin settings card. */
export interface WidthTierSettingsProps extends WidthTierPickerProps {
	/** Locale-bound translate function injected by the slot renderer (`locale: NS`). */
	t: TFunction;
}

/**
 * 插件设置页的宽度控制卡片：与浮层共用同一个 controller，逻辑只负责把快照
 * 渲染成档位选择、自定义宽度步进器，并把用户操作回传给 controller。
 * @param props - 快照 hook、controller actions 与插槽注入的 `t`。
 * @returns 设置页卡片。
 */
export function WidthTierSettings({ usePicker, actions, t }: WidthTierSettingsProps) {
	const state = usePicker((snapshot) => snapshot);
	const headingId = useId();
	const tiersLabelId = useId();
	const inputId = useId();
	const hintId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const customValue = state.custom.value;
	const [draft, setDraft] = useState(customValue === null ? "" : String(customValue));

	/* 控制器快照变化（例如另一标签页改宽度、原生手柄拖拽）时把草稿同步回
	 * 当前值；用户正在输入时 customValue 不变，所以不会打断输入。 */
	useEffect(() => {
		setDraft(customValue === null ? "" : String(customValue));
	}, [customValue]);

	const resetDraft = (): void => {
		setDraft(customValue === null ? "" : String(customValue));
	};

	const commitWidth = (): void => {
		const value = Number(draft);
		if (draft.trim() === "" || !Number.isFinite(value)) {
			resetDraft();
			return;
		}
		const width = Math.min(state.custom.max, Math.max(state.custom.min, Math.round(value)));
		setDraft(String(width));
		actions.setCustomWidth(width);
	};

	return (
		<section className="dshwt-settings" aria-labelledby={headingId}>
			<header className="dshwt-settings-head">
				<span className="dshwt-settings-mark" aria-hidden="true">
					<svg viewBox="0 0 16 16" width="17" height="17" fill="none" focusable="false">
						<g fill="currentColor">
							<rect x="1.8" y="2.9" width="4.2" height="1.7" rx=".85" opacity=".55" />
							<rect x="1.8" y="6.05" width="6.2" height="1.7" rx=".85" opacity=".72" />
							<rect x="1.8" y="9.2" width="8.2" height="1.7" rx=".85" opacity=".88" />
							<rect x="1.8" y="12.35" width="10.2" height="1.7" rx=".85" />
						</g>
						<rect x="13.8" y="3.2" width="1.2" height="9.6" rx=".6" fill="currentColor" opacity=".9" />
					</svg>
				</span>
				<div className="dshwt-settings-headText">
					<h3 id={headingId} className="dshwt-settings-title">{t("settings.width")}</h3>
					<p className="dshwt-settings-desc">{t("settings.description")}</p>
				</div>
			</header>

			<div className="dshwt-settings-group">
				<div className="dshwt-settings-label" id={tiersLabelId}>{t("settings.tiers")}</div>
				<div className="dshwt-settings-tiers" role="group" aria-labelledby={tiersLabelId}>
					{state.items.map((item) => (
						<button
							key={item.id}
							type="button"
							className="dshwt-tier"
							aria-pressed={item.selected}
							onClick={() => {
								if (item.id !== "custom") {
									actions.selectTier(item.id);
									return;
								}
								/* 还没记录过自定义宽度时，先让输入框拿到焦点，不能凭空
								 * 把 fallback 列宽当成用户的宽度写进去。 */
								if (customValue === null) inputRef.current?.focus();
								else actions.selectTier("custom");
							}}
						>
							<span className="dshwt-tier-label">{item.label}</span>
							<span className="dshwt-tier-value">{item.value}</span>
							{item.note ? <span className="dshwt-tier-note">{item.note}</span> : null}
						</button>
					))}
				</div>
			</div>

			<div className="dshwt-settings-custom">
				<label className="dshwt-settings-label" htmlFor={inputId}>{state.custom.label}</label>
				<div className="dshwt-stepper">
					<button
						type="button"
						className="dshwt-step"
						aria-label={state.custom.decreaseLabel}
						disabled={customValue === null || customValue <= state.custom.min}
						onClick={() => actions.stepCustomWidth(-state.custom.step)}
					>−</button>
					<span className="dshwt-stepper-field">
						<input
							ref={inputRef}
							id={inputId}
							type="number"
							min={state.custom.min}
							max={state.custom.max}
							step={state.custom.step}
							value={draft}
							placeholder={t("value.custom.unset")}
							aria-describedby={hintId}
							onChange={(event) => setDraft(event.target.value)}
							onBlur={commitWidth}
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									commitWidth();
								}
								if (event.key === "Escape") resetDraft();
							}}
						/>
						<span className="dshwt-stepper-unit" aria-hidden="true">px</span>
					</span>
					<button
						type="button"
						className="dshwt-step"
						aria-label={state.custom.increaseLabel}
						disabled={customValue === null || customValue >= state.custom.max}
						onClick={() => actions.stepCustomWidth(state.custom.step)}
					>+</button>
				</div>
				<p className="dshwt-settings-hint" id={hintId}>
					{t("settings.customHint", {
						min: String(state.custom.min),
						max: String(state.custom.max),
					})}
				</p>
			</div>
		</section>
	);
}
