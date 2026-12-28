import { useEffect, useId, useState } from "react";
import type { WidthTierPickerProps } from "./WidthTierPicker.tsx";

/** Plugin-page controls sharing the floating picker's controller. */
export function WidthTierSettings({ usePicker, actions, title }: WidthTierPickerProps & { title: string }) {
	const state = usePicker((snapshot) => snapshot);
	const inputId = useId();
	const current = state.custom.value ?? state.custom.base;
	const [draft, setDraft] = useState(String(current));
	useEffect(() => setDraft(String(current)), [current]);

	const commitWidth = (): void => {
		const value = Number(draft);
		if (draft.trim() === "" || !Number.isFinite(value)) {
			setDraft(String(current));
			return;
		}
		const width = Math.min(state.custom.max, Math.max(state.custom.min, Math.round(value)));
		setDraft(String(width));
		actions.setCustomWidth(width);
	};

	return (
		<fieldset className="dshwt-settings">
			<legend>{title}</legend>
			<div className="dshwt-settings-tiers">
				{state.items.map((item) => (
					<button
						key={item.id}
						type="button"
						aria-pressed={item.selected}
						onClick={() => item.id === "custom"
							? actions.setCustomWidth(current)
							: actions.selectTier(item.id)}
					>
						{item.label} {item.value}{item.note ? ` · ${item.note}` : ""}
					</button>
				))}
			</div>
			<div className="dshwt-settings-custom">
				<label htmlFor={inputId}>{state.custom.label}</label>
				<button
					type="button"
					aria-label={state.custom.decreaseLabel}
					disabled={current <= state.custom.min}
					onClick={() => actions.stepCustomWidth(-state.custom.step)}
				>−</button>
				<input
					id={inputId}
					type="number"
					min={state.custom.min}
					max={state.custom.max}
					step={state.custom.step}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onBlur={commitWidth}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault();
							commitWidth();
						}
						if (event.key === "Escape") setDraft(String(current));
					}}
				/>
				<span>px</span>
				<button
					type="button"
					aria-label={state.custom.increaseLabel}
					disabled={current >= state.custom.max}
					onClick={() => actions.stepCustomWidth(state.custom.step)}
				>+</button>
			</div>
		</fieldset>
	);
}
