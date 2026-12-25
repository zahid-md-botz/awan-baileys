/**
 * AWAN private-chat fallback.
 *
 * WhatsApp strips interactive / native_flow button messages sent to a 1:1
 * or self-DM chat from a non-business sender — the relay "succeeds" but
 * nothing ever arrives, so the bot stays silent with no error. Groups show
 * the same buttons fine.
 *
 * Fix (Dec-18 bot fallback, now inside awan-baileys itself): when a message
 * with buttons / interactive content is sent to a private chat, send a
 * plain-text version instead — body text first, then the button labels as a
 * numbered list — so the message always arrives. Groups are unchanged.
 */

const WRAPPERS = ['viewOnceMessage', 'viewOnceMessageV2', 'ephemeralMessage', 'documentWithCaptionMessage'] as const

const unwrap = (message: Record<string, unknown>): Record<string, unknown> => {
	let current: Record<string, unknown> = message || {}
	for (let i = 0; i < 4; i++) {
		let next: Record<string, unknown> | null = null
		for (const key of WRAPPERS) {
			const value = current[key]
			if (value && typeof value === 'object' && 'message' in (value as Record<string, unknown>)) {
				next = (value as Record<string, unknown>).message as Record<string, unknown>
				break
			}
		}
		if (!next) {
			return current
		}
		current = next
	}
	return current
}

const textOf = (value: unknown): string | undefined => {
	if (typeof value === 'string' && value.trim()) {
		return value
	}
	if (value && typeof value === 'object') {
		const obj = value as Record<string, unknown>
		if (typeof obj.text === 'string' && obj.text.trim()) {
			return obj.text
		}
		if (typeof obj.displayText === 'string' && obj.displayText.trim()) {
			return obj.displayText
		}
	}
	return undefined
}

const buttonLabel = (button: unknown): string | undefined => {
	if (!button || typeof button !== 'object') {
		return undefined
	}
	const b = button as Record<string, unknown>
	// Quick-reply / reply buttons: { buttonText: { displayText } }
	const fromText = textOf(b.buttonText) || textOf(b.hydratedButtonText)
	if (fromText) {
		return fromText
	}
	// Native-flow buttons carry JSON params: { params_json: '{"id":..,"display_text":..}' }
	if (typeof b.params_json === 'string') {
		try {
			const parsed = JSON.parse(b.params_json) as Record<string, unknown>
			return textOf(parsed.display_text) || textOf(parsed.displayText) || (typeof parsed.id === 'string' ? parsed.id : undefined)
		} catch {
			// not JSON — fall through
		}
	}
	if (typeof b.name === 'string' && b.name.trim()) {
		return b.name
	}
	if (typeof b.buttonId === 'string' && b.buttonId.trim()) {
		return b.buttonId
	}
	return undefined
}

const pushLabels = (labels: string[], buttons: unknown) => {
	if (!Array.isArray(buttons)) {
		return
	}
	for (const button of buttons) {
		const label = buttonLabel(button)
		if (label) {
			labels.push(label)
		}
	}
}

/** True for a 1:1 chat, self-DM, or LID DM — never for groups, channels or status. */
export const isPrivateChatJid = (jid: string | undefined): boolean => {
	if (!jid) {
		return false
	}
	if (jid.endsWith('@g.us') || jid.endsWith('@newsletter') || jid.endsWith('@broadcast')) {
		return false
	}
	return jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid')
}

const INTERACTIVE_KEYS = ['interactiveMessage', 'buttonsMessage', 'templateMessage', 'listMessage', 'carouselMessage'] as const

/** True when the (unwrapped) message is a button / interactive message WhatsApp strips in 1:1. */
export const isInteractiveMessage = (message: unknown): boolean => {
	if (!message || typeof message !== 'object') {
		return false
	}
	const inner = unwrap(message as Record<string, unknown>)
	return INTERACTIVE_KEYS.some(key => key in inner)
}

/**
 * Plain-text version of a button / interactive message: body first, then
 * each button label as a numbered line. Returns null when nothing readable
 * could be extracted (caller then sends the original message unchanged).
 */
export const interactiveToPlainText = (message: unknown): string | null => {
	if (!message || typeof message !== 'object') {
		return null
	}
	const inner = unwrap(message as Record<string, unknown>)
	const lines: string[] = []
	const labels: string[] = []

	const interactive = inner.interactiveMessage as Record<string, unknown> | undefined
	if (interactive) {
		const body = textOf(interactive.body)
		if (body) {
			lines.push(body)
		}
		const header = interactive.header as Record<string, unknown> | undefined
		const headerText = textOf(header?.title) || textOf(header?.subtitle) || textOf(header?.text)
		if (headerText) {
			lines.push(headerText)
		}
		const footer = textOf(interactive.footer)
		if (footer) {
			lines.push(footer)
		}
		const nativeFlow = interactive.nativeFlowMessage as Record<string, unknown> | undefined
		pushLabels(labels, nativeFlow?.buttons)
		pushLabels(labels, interactive.buttons)
	}

	const buttonsMsg = inner.buttonsMessage as Record<string, unknown> | undefined
	if (buttonsMsg) {
		const body = textOf(buttonsMsg.contentText)
		if (body) {
			lines.push(body)
		}
		const footer = textOf(buttonsMsg.footerText)
		if (footer) {
			lines.push(footer)
		}
		pushLabels(labels, buttonsMsg.buttons)
	}

	const template = inner.templateMessage as Record<string, unknown> | undefined
	const hydrated = template?.hydratedTemplate as Record<string, unknown> | undefined
	if (hydrated) {
		const body = textOf(hydrated.hydratedContentText)
		if (body) {
			lines.push(body)
		}
		const footer = textOf(hydrated.hydratedFooterText)
		if (footer) {
			lines.push(footer)
		}
		pushLabels(labels, hydrated.hydratedButtons)
	}

	const list = inner.listMessage as Record<string, unknown> | undefined
	if (list) {
		const title = textOf(list.title)
		if (title) {
			lines.push(title)
		}
		const description = textOf(list.description)
		if (description) {
			lines.push(description)
		}
		const footer = textOf(list.footerText)
		if (footer) {
			lines.push(footer)
		}
		if (Array.isArray(list.sections)) {
			for (const section of list.sections as Array<Record<string, unknown>>) {
				if (Array.isArray(section.rows)) {
					for (const row of section.rows as Array<Record<string, unknown>>) {
						const label = textOf(row.title)
						if (label) {
							labels.push(label)
						}
					}
				}
			}
		}
	}

	const carousel = inner.carouselMessage as Record<string, unknown> | undefined
	if (carousel && Array.isArray(carousel.cards)) {
		for (const card of carousel.cards as Array<Record<string, unknown>>) {
			const cardText = interactiveToPlainText(card)
			if (cardText) {
				lines.push(cardText)
			}
		}
	}

	if (!lines.length && !labels.length) {
		return null
	}
	let text = lines.join('\n')
	if (labels.length) {
		if (text) {
			text += '\n\n'
		}
		text += labels.map((label, i) => `${i + 1}. ${label}`).join('\n')
	}
	return text
}
