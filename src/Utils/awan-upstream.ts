/**
 * AWAN upstream observer + safety defaults.
 *
 * Imaandari se do baatein pehle:
 *
 * 1. Ye library WhatsApp ki OFFICIAL library nahi hai — koi bhi Baileys
 *    fork official nahi hota. Ye WhatsApp Web protocol par bani hui hai,
 *    upstream WhiskeySockets Baileys / stablebail se li gayi hai. Is liye
 *    "100% official" ya "100% anti-ban guarantee" koi nahi de sakta —
 *    WhatsApp kabhi bhi kisi account ko rok sakta hai.
 *
 * 2. Upstream update khud-ba-khud code me merge nahi ho sakta. Aik galat
 *    update poora bot gira sakta hai ya ban risk badha sakta hai. Is liye
 *    ye module sirf OBSERVE karta hai: nayi upstream release aate hi
 *    batata hai, aur adopt sirf kb par live test ke baad hota hai.
 *
 * Safety jo is module me hai (defaults, guarantee nahi):
 * - message bhejte waqt delay / pacing, taake aik saath flood na ho
 * - retry ki had — fail hone par andha retry nahi, warna WMex wala
 *   49-dafa retry masla wapas aata hai
 * - koi credential / session kabhi log nahi hota
 */
export const AWAN_UPSTREAM = {
	/** Upstream jahan se ye fork li gayi hai. */
	source: '@whiskeysockets/baileys (via @qadeer-xtech/stablebail 1.1.2)',
	npmPackage: '@whiskeysockets/baileys',
	currentBase: 'stablebail 1.1.2',
	/** Update adopt karne ka tareeqa: check -> kb test -> phir adopt. */
	adoptPolicy: 'check-only, adopt after live test on kb, never auto-merge'
} as const

export const AWAN_SAFETY = {
	/** Do messages ke darmiyan kam se kam waqfa (ms). */
	minDelayBetweenMessagesMs: 1000,
	/** Aik action par zyada se zyada retry. */
	maxRetries: 2,
	/** Retry ke darmiyan waqfa (ms). */
	retryDelayMs: 5000,
	/** Follow / react sirf pehli pairing par, har reconnect par nahi. */
	followOnlyOnFirstPairing: true
} as const

export type UpstreamCheckResult = {
	currentBase: string
	latestUpstreamVersion: string | null
	updateAvailable: boolean | null
	checkedAt: string
	note: string
}

/**
 * Upstream me nayi release hai ya nahi — sirf check karta hai, kuch install
 * ya merge nahi karta. Network na ho to updateAvailable null rehta hai.
 * Ye function boot par khud nahi chalta; jab chahiye tab call karo.
 */
export const checkUpstreamBaileysUpdate = async (): Promise<UpstreamCheckResult> => {
	const checkedAt = new Date().toISOString()
	try {
		const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(AWAN_UPSTREAM.npmPackage)}/latest`, {
			headers: { accept: 'application/json' }
		})
		if (!res.ok) {
			throw new Error('npm registry ne ' + res.status + ' diya')
		}
		const data = (await res.json()) as { version?: string }
		const latest = typeof data.version === 'string' ? data.version : null
		return {
			currentBase: AWAN_UPSTREAM.currentBase,
			latestUpstreamVersion: latest,
			updateAvailable: latest ? latest !== AWAN_UPSTREAM.currentBase : null,
			checkedAt,
			note: 'Update mile to pehle kb par test karo, phir adopt karo — auto-merge kabhi nahi.'
		}
	} catch (error) {
		return {
			currentBase: AWAN_UPSTREAM.currentBase,
			latestUpstreamVersion: null,
			updateAvailable: null,
			checkedAt,
			note: 'Upstream check nahi ho saka: ' + (error instanceof Error ? error.message : String(error))
		}
	}
}
