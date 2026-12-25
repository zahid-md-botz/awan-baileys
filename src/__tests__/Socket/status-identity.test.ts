import { jest } from '@jest/globals'

const encrypted: Array<{ meId: string; group: string }> = []
const nodes: any[] = []
let groupMode = 'lid'
const noop = () => {}
const logger = { trace: noop, debug: noop, info: noop, warn: noop, error: noop }
const socket = {
authState: {
creds: { me: { id: '100:1@s.whatsapp.net', lid: '900:1@lid' } },
keys: { transaction: async (fn: any) => fn(), get: async () => ({}), set: async () => {} }
},
signalRepository: {
lidMapping: { getLIDForPN: async () => undefined },
encryptGroupMessage: async (data: any) => {
encrypted.push(data)
return { ciphertext: Buffer.from('encrypted'), senderKeyDistributionMessage: Buffer.from('key') }
}
},
groupMetadata: async () => ({ participants: [], addressingMode: groupMode }),
sendNode: async (node: any) => { nodes.push(node) },
serverProps: {},
registerSocketEndHandler: noop
}

jest.unstable_mockModule('../../Socket/newsletter', () => ({ makeNewsletterSocket: () => socket }))
const { makeMessagesSocket } = await import('../../Socket/messages-send')

describe('status broadcast sender identity', () => {
beforeEach(() => { encrypted.length = 0; nodes.length = 0 })
const create = () => makeMessagesSocket({
logger,
patchMessageBeforeSending: (message: any) => message,
enableRecentMessageCache: false
} as any)

it('uses the PN sender for a status broadcast without group addressing metadata', async () => {
await create().relayMessage('status@broadcast', {
reactionMessage: { text: '❤️', key: { remoteJid: 'status@broadcast', participant: '200@s.whatsapp.net', id: 'source', fromMe: false } }
}, { messageId: 'test-status', statusJidList: [] })
expect(encrypted[0]?.meId).toBe('100:1@s.whatsapp.net')
expect(nodes[0].attrs.to).toBe('status@broadcast')
expect(nodes[0].attrs.type).toBe('reaction')
expect(nodes[0].attrs.addressing_mode).toBeUndefined()
expect(nodes[0].content.find((node: any) => node.tag === 'meta')?.attrs.content_type).toBe('add_on')
})

it('preserves supplied meta attributes without adding a duplicate node', async () => {
const meta = { tag: 'meta', attrs: { custom: 'preserved' } }
await create().relayMessage('status@broadcast', {
reactionMessage: { text: '🔥', key: { remoteJid: 'status@broadcast', id: 'source' } }
}, { messageId: 'test-meta', statusJidList: [], additionalNodes: [meta] })
expect(nodes[0].content.filter((node: any) => node.tag === 'meta')).toEqual([
{ tag: 'meta', attrs: { custom: 'preserved', content_type: 'add_on' } }
])
expect(meta.attrs).toEqual({ custom: 'preserved' })
})

it('does not mark an ordinary status publication as an addon', async () => {
await create().relayMessage('status@broadcast', { conversation: 'status' }, { messageId: 'test-publication', statusJidList: [] })
expect(nodes[0].content.some((node: any) => node.tag === 'meta')).toBe(false)
})

it.each(['lid', 'pn'])('preserves group %s addressing', async mode => {
groupMode = mode
await create().relayMessage('123@g.us', { conversation: 'test' }, { messageId: 'test-group' })
expect(encrypted[0]?.meId).toBe(mode === 'lid' ? '900:1@lid' : '100:1@s.whatsapp.net')
expect(nodes[0].attrs.addressing_mode).toBe(mode)
expect(nodes[0].content.some((node: any) => node.tag === 'meta')).toBe(false)
})
})
