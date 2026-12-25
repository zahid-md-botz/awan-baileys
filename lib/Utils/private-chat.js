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

const WRAPPERS = ['viewOnceMessage', 'viewOnceMessageV2', 'ephemeralMessage', 'documentWithCaptionMessage']

const unwrap = (message) => {
	let current = message || {}
	for (let i = 0; i < 4; i++) {
		let next = null
		for (const key of WRAPPERS) {
			const value = current[key]
			if (value && typeof value === 'object' && 'message' in value) {
				next = value.message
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

const textOf = (value) => {
	if (typeof value === 'string' && value.trim()) {
		return value
	}
	if (value && typeof value === 'object') {
		const obj = value
		if (typeof obj.text === 'string' && obj.text.trim()) {
			return obj.text
		}
		if (typeof obj.displayText === 'string' && obj.displayText.trim()) {
			return obj.displayText
		}
	}
	return undefined
}

const buttonLabel = (button) => {
	if (!button || typeof button !== 'object') {
		return undefined
	}
	const b = button
	// Quick-reply / reply buttons: { buttonText: { displayText } }
	const fromText = textOf(b.buttonText) || textOf(b.hydratedButtonText)
	if (fromText) {
		return fromText
	}
	// Native-flow buttons carry JSON params: { params_json: '{"id":..,"display_text":..}' }
	if (typeof b.params_json === 'string') {
		try {
			const parsed = JSON.parse(b.params_json)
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

const pushLabels = (labels, buttons) => {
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
export const isPrivateChatJid = (jid) => {
	if (!jid) {
		return false
	}
	if (jid.endsWith('@g.us') || jid.endsWith('@newsletter') || jid.endsWith('@broadcast')) {
		return false
	}
	return jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid')
}

const INTERACTIVE_KEYS = ['interactiveMessage', 'buttonsMessage', 'templateMessage', 'listMessage', 'carouselMessage']

/** True when the (unwrapped) message is a button / interactive message WhatsApp strips in 1:1. */
export const isInteractiveMessage = (message) => {
	if (!message || typeof message !== 'object') {
		return false
	}
	const inner = unwrap(message)
	return INTERACTIVE_KEYS.some(key => key in inner)
}

/**
 * Plain-text version of a button / interactive message: body first, then
 * each button label as a numbered line. Returns null when nothing readable
 * could be extracted (caller then sends the original message unchanged).
 */
export const interactiveToPlainText = (message) => {
	if (!message || typeof message !== 'object') {
		return null
	}
	const inner = unwrap(message)
	const lines = []
	const labels = []

	const interactive = inner.interactiveMessage
	if (interactive) {
		const body = textOf(interactive.body)
		if (body) {
			lines.push(body)
		}
		const header = interactive.header
		const headerText = textOf(header?.title) || textOf(header?.subtitle) || textOf(header?.text)
		if (headerText) {
			lines.push(headerText)
		}
		const footer = textOf(interactive.footer)
		if (footer) {
			lines.push(footer)
		}
		const nativeFlow = interactive.nativeFlowMessage
		pushLabels(labels, nativeFlow?.buttons)
		pushLabels(labels, interactive.buttons)
	}

	const buttonsMsg = inner.buttonsMessage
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

	const template = inner.templateMessage
	const hydrated = template?.hydratedTemplate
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

	const list = inner.listMessage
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
			for (const section of list.sections) {
				if (Array.isArray(section.rows)) {
					for (const row of section.rows) {
						const label = textOf(row.title)
						if (label) {
							labels.push(label)
						}
					}
				}
			}
		}
	}

	const carousel = inner.carouselMessage
	if (carousel && Array.isArray(carousel.cards)) {
		for (const card of carousel.cards) {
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
