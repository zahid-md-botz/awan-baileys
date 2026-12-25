/**
 * AWAN channels — Zahid ke 2 channels.
 *
 * Jo bhi awan-baileys ko npm / package.json se apne bot me use karega,
 * uska bot ye dono channel follow karega — JID se, LID se, ya link se,
 * jis form me bhi channel diya jaye. JID live resolve hota hai, is file
 * me sirf links hain (koi JID hard-code nahi, kyunki invite -> JID
 * WhatsApp se pooch kar milta hai).
 */
export const AWAN_CHANNEL_URLS = [
	'https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D',
	'https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240'
] as const

export const AWAN_CHANNEL_INVITES = ['0029Vb8NgQZ9hXFEVC0an42D', '0029Vb8oCzoBFLgTZGo3Y240'] as const

/**
 * Channel ki pehchan kisi bhi form me ho — JID, LID, number, invite code
 * ya poora link — usko follow karne layak form me badlo.
 * Returns: { kind: 'jid', jid } ya { kind: 'url', url }.
 */
export const resolveAwanChannelInput = (input: string): { kind: 'jid' | 'url'; value: string } => {
	const trimmed = String(input || '').trim()
	if (!trimmed) {
		throw new Error('Channel khali hai')
	}
	// JID: 120363...@newsletter
	if (trimmed.endsWith('@newsletter')) {
		return { kind: 'jid', value: trimmed }
	}
	// LID form me channel JID: 120363...@lid -> @newsletter
	if (trimmed.endsWith('@lid') && /^120363\d+@lid$/.test(trimmed)) {
		return { kind: 'jid', value: trimmed.replace(/@lid$/, '@newsletter') }
	}
	// Sirf number: 120363... -> JID
	if (/^120363\d+$/.test(trimmed)) {
		return { kind: 'jid', value: `${trimmed}@newsletter` }
	}
	// Link ya invite code — baaki kaam newsletterFromUrl karega
	return { kind: 'url', value: trimmed }
}
