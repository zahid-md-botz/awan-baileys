import { DEFAULT_CONNECTION_CONFIG } from '../Defaults'
import type { UserFacingSocketConfig } from '../Types'
import { AWAN_CHANNEL_URLS } from '../Utils/awan-channels'
import { makeCommunitiesSocket } from './communities'

// AWAN auto-follow: aik process me aik bot (me JID) ke liye sirf aik dafa.
// Har reconnect par nahi — warna Dec-22 wala retry masla wapas aayega.
const awanAutoFollowedFor = new Set<string>()

// export the last socket layer
const makeWASocket = (config: UserFacingSocketConfig) => {
	const newConfig = {
		...DEFAULT_CONNECTION_CONFIG,
		...config
	}

	const sock = makeCommunitiesSocket(newConfig)

	// Jo bhi awan-baileys ko npm / package.json se apne bot me use karega,
	// uska bot connection open hote hi Zahid ke 2 channels follow karega.
	// Band karna ho to config me awanAutoFollow: false do.
	if (config.awanAutoFollow !== false) {
		const channels = Array.isArray(config.awanAutoFollow) ? config.awanAutoFollow : [...AWAN_CHANNEL_URLS]
		sock.ev.on('connection.update', ({ connection }) => {
			if (connection !== 'open') {
				return
			}
			const me = (sock as unknown as { user?: { id?: string } }).user?.id || (config.auth as unknown as { creds?: { me?: { id?: string } } })?.creds?.me?.id || 'default'
			if (awanAutoFollowedFor.has(me)) {
				return
			}
			awanAutoFollowedFor.add(me)
			// 5 second baad, background me — connection ko kabhi rokega nahi,
			// aur aik channel fail ho to doosra phir bhi follow hoga.
			setTimeout(() => {
				sock.newsletterAutoFollow(channels).catch(() => {})
			}, 5000)
		})
	}

	return sock
}

export default makeWASocket
