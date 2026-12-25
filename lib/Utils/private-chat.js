/**
 * AWAN private-chat buttons.
 *
 * WhatsApp strips interactive / native_flow button messages sent to a 1:1
 * or self-DM chat from a non-business sender — the relay "succeeds" but
 * nothing ever arrives, so the bot stays silent with no error. Groups show
 * the same buttons fine.
 *
 * Fix: in a private chat, convert the interactive message to the button
 * format WhatsApp actually renders for a regular account —
 *   - 1–3 buttons of any kind -> `buttonsMessage` (real tappable buttons:
 *     quick-reply, channel link, copy button — link/copy as native-flow
 *     buttons, exactly like the old Baileys sent them)
 *   - more buttons, or a list   -> `listMessage` (tap "Options", pick a row)
 *   - carousel results          -> `listMessage`, one row per card
 *   - no tappable button at all -> plain text (last resort only)
 * The button/list ids are kept exactly as the bot sent them, so a tap comes
 * back as `buttonsResponseMessage` / `listResponseMessage`, which the bot
 * already handles. Groups are unchanged.
 *
 * The conversion lives in `generateWAMessageFromContent` (Utils/messages),
 * the one place every button send goes through — the bot builds its buttons
 * with `generateWAMessageFromContent` + `relayMessage`, NOT with
 * `sendMessage`, so a hook in `sendMessage` alone never sees them.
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

const parseButtonParams = (raw) => {
	if (typeof raw !== 'string' || !raw.trim()) {
		return null
	}
	try {
		const parsed = JSON.parse(raw)
		return parsed && typeof parsed === 'object' ? parsed : null
	} catch {
		return null
	}
}

/**
 * One button out of any shape the bot sends:
 * native-flow `{ name, buttonParamsJson }` (the bot's real shape — the field
 * is `buttonParamsJson`, not `params_json`), hydrated `{ buttonText }`,
 * or legacy `{ buttonId, buttonText }`.
 */
const extractButton = (button, index) => {
	if (!button || typeof button !== 'object') {
		return null
	}
	const b = button
	const params =
		parseButtonParams(b.buttonParamsJson) || parseButtonParams(b.params_json) || parseButtonParams(b.paramsJson)
	const name = typeof b.name === 'string' ? b.name : ''
	let label = textOf(b.buttonText) || textOf(b.hydratedButtonText)
	let id = typeof b.buttonId === 'string' ? b.buttonId : ''
	let url
	let copyCode
	if (params) {
		label = label || textOf(params.display_text) || textOf(params.displayText)
		id = id || (typeof params.id === 'string' ? params.id : '')
		if (typeof params.url === 'string' && params.url.trim()) {
			url = params.url
		}
		if (typeof params.copy_code === 'string') {
			copyCode = params.copy_code
		}
	}
	if (!label) {
		label = name || id || `Option ${index + 1}`
	}
	if (!id) {
		id = `btn_${index}`
	}
	let kind = 'quick_reply'
	if (name === 'cta_url' || url) {
		kind = 'cta_url'
	} else if (name === 'cta_copy' || copyCode !== undefined) {
		kind = 'cta_copy'
	} else if (name && name !== 'quick_reply') {
		kind = 'other'
	}
	return { id, label, kind, ...(url ? { url } : {}), ...(copyCode !== undefined ? { copyCode } : {}) }
}

const collectButtons = (buttons) => {
	if (!Array.isArray(buttons)) {
		return []
	}
	const out = []
	buttons.forEach((btn, i) => {
		const b = extractButton(btn, i)
		if (b) {
			out.push(b)
		}
	})
	return out
}

const buttonLabel = (button) => {
	const b = extractButton(button, 0)
	return b?.label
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

const extractInteractiveParts = (message) => {
	if (!message || typeof message !== 'object') {
		return null
	}
	const inner = unwrap(message)
	// Already a legacy button/list message — nothing to convert.
	if (inner.buttonsMessage || inner.listMessage) {
		return null
	}
	const parts = { body: '', buttons: [], cards: [] }

	const interactive = inner.interactiveMessage
	if (interactive) {
		const header = interactive.header
		parts.headerTitle = textOf(header?.title) || textOf(header?.subtitle)
		parts.body = textOf(interactive.body) || ''
		parts.footer = textOf(interactive.footer)
		const nativeFlow = interactive.nativeFlowMessage
		parts.buttons = collectButtons(nativeFlow?.buttons)
		if (!parts.buttons.length) {
			parts.buttons = collectButtons(interactive.buttons)
		}
		const carousel = interactive.carouselMessage
		if (carousel && Array.isArray(carousel.cards)) {
			for (const card of carousel.cards) {
				const cardHeader = card.header
				const cardNative = card.nativeFlowMessage
				parts.cards.push({
					title: textOf(cardHeader?.title) || '',
					text: textOf(card.body) || '',
					buttons: collectButtons(cardNative?.buttons)
				})
			}
		}
	}

	const template = inner.templateMessage
	const hydrated = template?.hydratedTemplate
	if (hydrated) {
		if (!parts.body) {
			parts.body = textOf(hydrated.hydratedContentText) || ''
		}
		if (!parts.footer) {
			parts.footer = textOf(hydrated.hydratedFooterText)
		}
		if (!parts.buttons.length) {
			parts.buttons = collectButtons(hydrated.hydratedButtons)
		}
	}

	if (!parts.body && !parts.buttons.length && !parts.cards.length) {
		return null
	}
	return parts
}

const slice = (value, max) => (value || '').slice(0, max)

/**
 * Convert an interactive / native_flow message to the button format WhatsApp
 * renders in a 1:1 chat. Returns the replacement message content, or null
 * when no conversion applies (already a buttons/list message, or nothing
 * readable could be extracted — caller then keeps the original unchanged).
 * Button ids are preserved, so taps come back as buttons/list responses.
 */
export const interactiveToButtons = (message) => {
	const parts = extractInteractiveParts(message)
	if (!parts) {
		return null
	}
	const quick = parts.buttons.filter(b => b.kind === 'quick_reply')
	const cta = parts.buttons.filter(b => b.kind !== 'quick_reply')

	// Carousel results: one list row per card.
	if (parts.cards.length) {
		const rows = parts.cards.map((card, i) => ({
			rowId: card.buttons[0]?.id || `card_${i}`,
			title: slice(card.title || card.text || `Result ${i + 1}`, 24),
			description: slice(card.text, 72)
		}))
		return {
			listMessage: {
				title: slice(parts.headerTitle || 'Results', 60),
				description: parts.body || parts.cards.map(c => c.title).join('\n'),
				buttonText: 'Options',
				listType: 1,
				...(parts.footer ? { footerText: parts.footer } : {}),
				sections: [{ title: 'Results', rows }]
			}
		}
	}

	// 1–3 buttons of any kind: real buttons. Quick-reply buttons come back
	// as buttonsResponseMessage; link/copy buttons are native-flow buttons
	// (type 2 + nativeFlowInfo) — the URL opens, the code copies — exactly
	// like the buttons the old Baileys already sent in private chat.
	if (parts.buttons.length > 0 && parts.buttons.length <= 3) {
		return {
			buttonsMessage: {
				contentText: parts.body,
				...(parts.footer ? { footerText: parts.footer } : {}),
				buttons: parts.buttons.map(b => {
					if (b.kind === 'cta_url' && b.url) {
						return {
							buttonId: b.id,
							buttonText: { displayText: slice(b.label, 20) },
							type: 2,
							nativeFlowInfo: {
								name: 'cta_url',
								paramsJson: JSON.stringify({ display_text: b.label, url: b.url, merchant_url: b.url })
							}
						}
					}
					if (b.kind === 'cta_copy' && b.copyCode !== undefined) {
						return {
							buttonId: b.id,
							buttonText: { displayText: slice(b.label, 20) },
							type: 2,
							nativeFlowInfo: {
								name: 'cta_copy',
								paramsJson: JSON.stringify({ display_text: b.label, id: b.id, copy_code: b.copyCode })
							}
						}
					}
					return {
						buttonId: b.id,
						buttonText: { displayText: slice(b.label, 20) },
						type: 1
					}
				}),
				headerType: parts.headerTitle ? 2 : 1,
				...(parts.headerTitle ? { text: parts.headerTitle } : {})
			}
		}
	}

	// More buttons, or a mix with link/copy buttons: a list menu. A link or
	// copy button cannot be a row (a tap would send a wrong id to the bot),
	// so its link/code stays visible as text under the body.
	const rows = quick.map(b => ({ rowId: b.id, title: slice(b.label, 24), description: '' }))
	let description = parts.body
	for (const b of cta) {
		if (b.kind === 'cta_url' && b.url) {
			description += `\n${b.label}: ${b.url}`
		} else if (b.kind === 'cta_copy' && b.copyCode !== undefined) {
			description += `\n${b.label}: ${b.copyCode}`
		}
	}
	if (!rows.length) {
		// No tappable button at all — plain text is the only thing that arrives.
		const text = [description, parts.footer].filter(Boolean).join('\n\n')
		return text ? { text } : null
	}
	return {
		listMessage: {
			title: slice(parts.headerTitle || 'Menu', 60),
			description,
			buttonText: 'Options',
			listType: 1,
			...(parts.footer ? { footerText: parts.footer } : {}),
			sections: [{ title: 'Options', rows }]
		}
	}
}

/**
 * Plain-text version of a button / interactive message: body first, then
 * each button label as a numbered line. Kept as a helper for callers that
 * explicitly want text; the private-chat path now sends real buttons
 * (see `interactiveToButtons`). Returns null when nothing readable could
 * be extracted.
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
