/** Dictionary namespace owned by this plugin. */
export const NS = "width-tiers";

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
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
	"button.title.hint": "点击选择：{list}",
} as const;

/** One translatable key owned by this namespace. */
export type CopyKey = keyof typeof zh;

/** English dictionary, checked complete against the zh key set. */
export const en: Record<CopyKey, string> = {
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
	"button.title.hint": "Click to choose: {list}",
};

/** Japanese dictionary, checked complete against the zh key set. */
export const ja: Record<CopyKey, string> = {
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
	"button.title.hint": "クリックして選択：{list}",
};

/** Spanish dictionary, checked complete against the zh key set. */
export const es: Record<CopyKey, string> = {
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
	"button.title.hint": "Haz clic para elegir: {list}",
};

/** French dictionary, checked complete against the zh key set. */
export const fr: Record<CopyKey, string> = {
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
	"button.title.hint": "Cliquez pour choisir : {list}",
};

/** German dictionary, checked complete against the zh key set. */
export const de: Record<CopyKey, string> = {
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
	"button.title.hint": "Klicken zum Auswählen: {list}",
};

/** Russian dictionary, checked complete against the zh key set. */
export const ru: Record<CopyKey, string> = {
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
	"button.title.hint": "Нажмите, чтобы выбрать: {list}",
};

/** Brazilian Portuguese dictionary, checked complete against the zh key set. */
export const pt: Record<CopyKey, string> = {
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
	"button.title.hint": "Clique para escolher: {list}",
};

/**
 * Every shipped dictionary, keyed by the locale id the DSH locale service
 * accepts. The set matches the languages DSH ships (zh, en, ja, es, fr, de,
 * ru, pt); other languages fall back through English.
 */
export const dictionaries: Record<string, Record<CopyKey, string>> = {
	zh,
	en,
	ja,
	es,
	fr,
	de,
	ru,
	pt,
};

/** Translate one key of this namespace, with optional `{name}` placeholders. */
export type TFunction = (key: CopyKey, values?: Record<string, string>) => string;
