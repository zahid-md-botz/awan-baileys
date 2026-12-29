import { jest } from '@jest/globals'
import { readFileSync } from 'node:fs'
import { printStablebailBanner } from '../Utils/banner'

test('package identity uses the selected name and version', () => {
const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))
expect(pkg.name).toBe('@zaidi-techx/awan-baileys')
expect(pkg.version).toBe('1.0.3')
expect(pkg.author).toBe('MUHAMMAD ZAHID')
expect(pkg.repository.url).toBe('git+https://github.com/zahid-md-botz/awan-baileys.git')
expect(pkg.dependencies.libsignal).toBe('npm:@qadeer-xtech/libsignal@1.0.1')
expect(pkg.dependencies['whatsapp-rust-bridge']).toBe('npm:@qadeer-xtech/whatsapp-rust-bridge@1.0.1')
})

test('connection banner displays only the selected branding', () => {
const log = jest.spyOn(console, 'log').mockImplementation(() => {})
try {
printStablebailBanner()
expect(log).toHaveBeenCalledTimes(1)
const text = String(log.mock.calls[0]?.[0])
expect(text).toContain('AWAN-BAILEYS')
expect(text).toContain('MUHAMMAD ZAHID')
expect(text).not.toMatch(/qadeer|stablebail/i)
} finally {
log.mockRestore()
}
})
