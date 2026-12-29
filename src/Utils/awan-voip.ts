/**
 * AWAN vcall (voice + video call) — audio + video, kisi bhi panel par
 * chalne ke liye banaya gaya, panel ki had ke saath.
 *
 * Poora voip engine ab library ke saath bundled hai — `lib/voip/` (52
 * files: media/WaAudioEngine.js + WaVideoEngine.js, relay/WaManualRelay.js,
 * call/*, signaling/*, crypto/*, shim/*). Koi bhi bot jo awan-baileys
 * install kare, usko alag se lib/voip copy nahi karna — vcall plugin
 * (`examples/vcall.js`) engine ko library se hi load kar leta hai.
 * Audio wale message par reply karke `.vcall` karo to audio call, video
 * wale par reply karke karo to video call — plugin yehi karta hai.
 *
 * Engine ki files (bot ki lib/voip se li gayi hain):
 * - media/WaAudioEngine.js — ffmpeg se audio decode, opus codec
 * - media/WaVideoEngine.js — ffmpeg -> libx264 baseline H264, 24fps,
 *   scale/pad, IDR keyframes, RTP se video AU bhejta hai
 * - media/h264.js, media/audio-codec.js (WASM opus)
 * - relay/WaManualRelay.js — node:dgram UDP4 socket, DTLS, SCTP, STUN
 * - call/WaCallMediaSession.js, signaling/* — call invite / signalling
 * - index.js — video presets, upgradeToVideo, peer_video, playlist
 * - shim/baileys-resolve.js — awan-baileys PEHLE dhoondhta hai
 *
 * PANEL KI HAD (imaandari se):
 * Media UDP par chalta hai (WaManualRelay dgram udp4). Jis panel par
 * inbound UDP band hai (Railway, Vercel, serverless) wahan call ka
 * invite jayega ("Call ki ja rahi hai") lekin awaaz/video kabhi nahi
 * chalegi. Video + audio ke liye panel par ye chahiye:
 * 1. inbound UDP khula ho (VPS, Fly.io, Heroku — Railway nahi)
 * 2. ffmpeg PATH par ho (video + audio dono ke liye)
 * 3. Node 20+
 * checkAwanVoipHost() boot par yehi check karta hai aur saaf batata hai.
 */
export const AWAN_VCALL = {
	/** Aik saath max kitne logon ko call. */
	maxParallel: 5,
	/** Do calls ke beech gap (ms) — ban se bachne ke liye. */
	callGapMs: 1500,
	videoFps: 24,
	videoPresets: {
		'240p': { width: 320, height: 240, frameRate: 20 },
		'360p': { width: 640, height: 360, frameRate: 30 },
		'480p': { width: 854, height: 480, frameRate: 30 },
		'720p': { width: 1280, height: 720, frameRate: 30 }
	},
	/** Bot ki vcall commands — ye plugin examples/vcall.js me hai. */
	commands: ['.vping', '.vcall', '.vcallend']
} as const

export type AwanVideoConfig = { width: number; height: number; frameRate: number }

/** Source video ki shakl ke hisaab se canvas: portrait -> portrait, landscape -> landscape. */
export const pickAwanVideoConfig = (dims: { w: number; h: number } | null): AwanVideoConfig => {
	const portrait = { width: 576, height: 1024, frameRate: AWAN_VCALL.videoFps }
	const landscape = { width: 1024, height: 576, frameRate: AWAN_VCALL.videoFps }
	const square = { width: 576, height: 576, frameRate: AWAN_VCALL.videoFps }
	if (!dims) {
		return portrait
	}
	if (dims.w > dims.h * 1.05) {
		return landscape
	}
	if (dims.h > dims.w * 1.05) {
		return portrait
	}
	return square
}

/**
 * Voip engine Baileys ko kis order me dhoondhe — awan-baileys PEHLE.
 * Bot ki lib/voip/shim/baileys-resolve.js me yehi list thi, usme
 * 'awan-baileys' tha hi nahi (sirf baileys / adiwajshing /
 * itsliaaa), is liye voip awan-baileys ko kabhi pakadta hi nahi tha.
 */
export const AWAN_BAILEYS_CANDIDATES = ['@zaidi-techx/awan-baileys', 'awan-baileys', 'baileys', '@whiskeysockets/baileys', '@itsliaaa/baileys'] as const

export type AwanVoipHostCheck = {
	ffmpeg: boolean
	udp: boolean
	canAudio: boolean
	canVideo: boolean
	panelOk: boolean
	reason: string
}

/**
 * Is panel par vcall chalega ya nahi — ffmpeg + UDP bind check.
 * Boot par aik dafa chalao, .vping me bhi yehi dikhata hai.
 */
export const checkAwanVoipHost = async (): Promise<AwanVoipHostCheck> => {
	const { execFile } = await import('node:child_process')
	const dgram = await import('node:dgram')
	const ffmpeg = await new Promise<boolean>(resolve => {
		execFile('ffmpeg', ['-version'], { timeout: 5000 }, err => resolve(!err))
	})
	const udp = await new Promise<boolean>(resolve => {
		try {
			const socket = dgram.createSocket('udp4')
			socket.once('error', () => {
				try {
					socket.close()
				} catch {}
				resolve(false)
			})
			socket.bind(0, () => {
				try {
					socket.close()
				} catch {}
				resolve(true)
			})
		} catch {
			resolve(false)
		}
	})
	const canAudio = ffmpeg && udp
	const canVideo = ffmpeg && udp
	const panelOk = canAudio && canVideo
	return {
		ffmpeg,
		udp,
		canAudio,
		canVideo,
		panelOk,
		reason: panelOk
			? 'Panel theek hai: ffmpeg + UDP dono hain, audio + video call chalegi.'
			: !ffmpeg && !udp
				? 'Panel par ffmpeg nahi hai aur UDP bhi band hai — vcall nahi chalegi. VPS / Fly.io use karo.'
				: !ffmpeg
					? 'ffmpeg nahi hai — audio + video dono ke liye ffmpeg PATH par chahiye.'
					: 'Inbound UDP band hai (jaise Railway) — call ka invite jayega lekin awaaz/video nahi chalegi.'
	}
}

/**
 * Voip engine ko load karo (dynamic import, ESM). Pehle library ke saath
 * bundled engine (`awan-baileys/lib/voip`), phir is file ke saath wala
 * `lib/voip`, phir bot ke diye hue paths / bot ka apna `lib/voip`.
 * Na mile to saaf error.
 */
export const createAwanVoip = async (conn: unknown, opts: Record<string, unknown> = {}, voipPaths: string[] = []) => {
	const path = await import('node:path')
	const fs = await import('node:fs')
	const { pathToFileURL } = await import('node:url')
	const voipOpts = { voipLogLevel: 'info', maxConcurrentCalls: AWAN_VCALL.maxParallel, ...opts }
	// 1. Bundled engine — npm se install hui awan-baileys ke saath aata hai.
	try {
		const bundled = await import('awan-baileys/lib/voip/index.js')
		if (bundled?.default) {
			return new bundled.default(conn, voipOpts)
		}
	} catch {}
	// 2. Is file ke saath wala lib/voip (repo se seedha chal raha ho to).
	try {
		const here = await import(new URL('../voip/index.js', import.meta.url).href)
		if (here?.default) {
			return new here.default(conn, voipOpts)
		}
	} catch {}
	// 3. Bot ke diye hue paths / bot ka apna lib/voip (purana tareeqa).
	const candidates = [
		...voipPaths,
		path.join(process.cwd(), 'lib/voip/index.js'),
		path.join(process.cwd(), 'lib/voip/index.mjs')
	]
	for (const file of candidates) {
		if (!fs.existsSync(file)) {
			continue
		}
		const mod = await import(pathToFileURL(file).href)
		const VoipClass = mod.default
		if (!VoipClass) {
			throw new Error('lib/voip/index.js me default export nahi mila')
		}
		return new VoipClass(conn, voipOpts)
	}
	throw new Error('voip engine nahi mila — awan-baileys ke saath bundled lib/voip hona chahiye, ya bot ke paas apna lib/voip/index.js')
}
