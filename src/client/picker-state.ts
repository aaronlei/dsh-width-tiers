import type { TierId } from "./model.ts";

/** Resolved button presentation for the current tier. */
export interface PickerButtonState {
	/** Whether the tier differs from the app default. */
	active: boolean;
	/** Localized tier label. */
	label: string;
	/** Live width text shown in the menu entry. */
	value: string;
	/** Localized accessible name. */
	ariaLabel: string;
	/** Native title text (summary + pick hint). */
	title: string;
}

/** One resolved menu row. */
export interface PickerMenuItemState {
	id: TierId;
	label: string;
	value: string;
	/** Secondary line, e.g. the full tier's sidebar-collapse note. */
	note?: string;
	selected: boolean;
}

/** Fixed-position style of the drag guide bubble. */
export interface PickerGuideStyle {
	left: string;
	right: string;
	top: string;
}

/** Drag-guide presentation. */
export interface PickerGuideState {
	active: boolean;
	dragging: boolean;
	mode: "hint" | "live";
	text: string;
	style: PickerGuideStyle;
	/** Polite live-region copy: set when a hint opens or a drag settles. */
	announcement: string;
}

/** Immutable render snapshot published by the width-tier controller. */
export interface PickerSnapshot {
	tier: TierId;
	menuOpen: boolean;
	/** Increments on every tier selection so the button can replay its ring. */
	pulse: number;
	button: PickerButtonState;
	items: readonly PickerMenuItemState[];
	custom: PickerCustomEditorState;
	hint: PickerHintState;
	guide: PickerGuideState;
}

/** Resolved state of the menu's custom-width editor. */
export interface PickerCustomEditorState {
	/** Recorded custom width (px), or null before a value is set. */
	value: number | null;
	/** Width a first edit starts from (px) when no custom value is recorded. */
	base: number;
	/** Smallest width the editor accepts (px). */
	min: number;
	/** Largest width the editor accepts right now (px). */
	max: number;
	/** Step used by the decrease / increase buttons and number input (px). */
	step: number;
	/** Localized accessible label of the width input. */
	label: string;
	/** Localized accessible labels of the step buttons. */
	decreaseLabel: string;
	increaseLabel: string;
}

/** First-run hint pointing at the floating picker. */
export interface PickerHintState {
	visible: boolean;
	text: string;
}

/** Observable source consumed by the slot renderer's `usePicker` hook. */
export interface PickerSource {
	getSnapshot(): PickerSnapshot;
	subscribe(listener: () => void): () => void;
}

/** User actions the React picker dispatches; all state lives in the controller. */
export interface PickerActions {
	toggleMenu(): void;
	closeMenu(): void;
	selectTier(tier: TierId): void;
	/** Set an exact custom width (px), clamped to the editor's range. */
	setCustomWidth(px: number): void;
	/** Step the custom width (px) from its recorded value or current width. */
	stepCustomWidth(delta: number): void;
	cancelGuide(): void;
	/** Report the rendered guide width so placement uses the real bubble size. */
	measureGuide(width: number): void;
}
