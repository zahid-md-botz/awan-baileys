import { jest } from '@jest/globals'
import { proto } from '../../../WAProto/index.js'
import { MEDIA_HKDF_KEY_MAPPING, MEDIA_PATH_MAP } from '../../../src/Defaults'

const nodes: any[] = []
const noop = () => {}
const logger = { trace: noop, debug: noop, info: noop, warn: noop, error: noop }
const socket = {
authState: {
creds: { me: { id: '100:1@s.whatsapp.net', lid: '900:1@lid' } },
keys: {
transaction: async (fn: any) => fn(),
get: async () => ({}),
set: async () => {}
}
},
signalRepository: {
lidMapping: {
getLIDForPN: async () => undefined,
getPNForLID: async () => undefined,
getLIDsForPNs: async () => [],
storeLIDPNMappings: async () => {}
},
encryptGroupMessage: async () => ({ ciphertext: Buffer.from('encrypted'), senderKeyDistributionMessage: Buffer.from('key') })
},
groupMetadata: async () => ({ participants: [], addressingMode: 'lid' }),
sendNode: async (node: any) => { nodes.push(node) },
serverProps: {},
registerSocketEndHandler: noop
}

jest.unstable_mockModule('../../Socket/newsletter', () => ({ makeNewsletterSocket: () => socket }))
const { makeMessagesSocket } = await import('../../Socket/messages-send')

describe('shared chat theme protocol', () => {
beforeEach(() => { nodes.length = 0 })

it('round-trips the chat theme setting protobuf payload', () => {
const payload = {
type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
chatThemeSetting: {
settingTimestampMs: 1234,
solidColor: {
backgroundLightArgb: 0xff123456,
backgroundDarkArgb: 0xff123456,
isDoodleEnabled: false
},
customImage: {
directPath: '/mms/image/theme',
mediaKey: Buffer.from('media-key'),
fileEncSha256: Buffer.from('enc-sha'),
fileSha256: Buffer.from('sha'),
dimLevel: 0.25
}
}
}
const bytes = proto.Message.ProtocolMessage.encode(payload as any).finish()
const decoded = proto.Message.ProtocolMessage.decode(bytes)
expect(decoded.type).toBe(34)
expect(decoded.chatThemeSetting?.settingTimestampMs?.toString()).toBe('1234')
expect(decoded.chatThemeSetting?.solidColor?.backgroundLightArgb).toBe(0xff123456)
expect(decoded.chatThemeSetting?.solidColor?.isDoodleEnabled).toBe(false)
expect(decoded.chatThemeSetting?.customImage?.directPath).toBe('/mms/image/theme')
expect(decoded.chatThemeSetting?.customImage?.mediaKey).toEqual(Buffer.from('media-key'))
expect(decoded.chatThemeSetting?.customImage?.dimLevel).toBeCloseTo(0.25)
})

it('uses the chat_theme stanza route for a group theme setting', async () => {
const create = () => makeMessagesSocket({
logger,
patchMessageBeforeSending: (message: any) => message,
enableRecentMessageCache: false
} as any)

await create().relayMessage('123@g.us', {
protocolMessage: {
type: 34,
chatThemeSetting: { clearTheme: true }
}
} as any, { messageId: 'test-chat-theme' })

expect(nodes).toHaveLength(1)
expect(nodes[0].attrs.to).toBe('123@g.us')
expect(nodes[0].attrs.type).toBe('chat_theme')
})

it('registers the wallpaper media key and upload path', () => {
expect(MEDIA_HKDF_KEY_MAPPING['chat-wallpaper-image']).toBe('Chat Wallpaper')
expect(MEDIA_PATH_MAP['chat-wallpaper-image']).toBe('/mms/image')
})
})
