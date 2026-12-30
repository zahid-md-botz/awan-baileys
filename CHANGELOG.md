# awan-baileys

## 1.0.5 — auto-follow opt-in (MAL-2026-22470 fix)

- **Flag kya tha:** Dec 30, 2026 ko OSV / OpenSSF ne `@zahidtechx/awan-baileys` 1.0.3 aur 1.0.4 ko "malicious" flag kiya (MAL-2026-22470, GitHub advisory, critical, CWE-506) — **sirf default-ON auto-follow ki wajah se**: connection open hote hi bot Zahid ke 2 channels khud follow kar leta tha. Analysis me saaf likha hai: **koi credential theft nahi, runtime par koi code download nahi, koi data bahar nahi gaya** — flag sirf is default-ON account action ki wajah se tha.
- **Fix:** auto-follow ab **opt-in only** hai. Default OFF — `awanAutoFollow` na do ya `false` do to kuch follow nahi hota. Follow sirf tab hota hai jab owner config me khud kahe: `awanAutoFollow: true` (Zahid ke 2 channels) ya apni list `awanAutoFollow: ['link/JID', ...]`. Jab opt-in ho to pehle jaisa hi chalta hai: aik dafa per bot per process, connection open hone ke 5 second baad, background me. `newsletterAutoFollow` explicit API waisi hi hai — owner khud call kar sakta hai.
- **Bot-side note:** AWAN MD bot ko Zahid ke channels follow rakhne ke liye `makeWASocket` config me `awanAutoFollow: true` **explicit** dena hoga — ye bot-side change hai, alag se karna hai. Bina iske 1.0.5 par bot kuch follow nahi karega.
- **Default logger silent:** library ka default logger ab `silent` hai — bot ke log me Baileys ka koi log (info/warn/error) nahi jayega. Owner ko logs chahiye hon to apna `logger` socket config me de (wahi chalega, opt-in). Banner is se alag hai — wo aik dafa per connection `console.log` se print hota hai (brand), band karna ho to `banner: false`.
- **Purani versions:** 1.0.3 / 1.0.4 flagged hi rahenge — unka retroactive fix nahi hai. Nayi installs 1.0.5 par aayengi.
- Checks: changed lib files `node --check` pass; braces balanced in all changed files; `awanAutoFollow !== false` default-on gate kahin nahi raha (only gate: `=== true || Array.isArray(...)`); `newsletterAutoFollow` sirf opt-in gate ke peeche call hota hai; default logger level `silent` prove hua (real `lib/Utils/logger.js`, pino stubbed — tree me `node_modules` nahi hai, is liye full load test aur jest nahi chal sake); `wahab` code (src/lib) me 0 — docs me sirf Wahab comparison ki history lines hain.

## 1.0.4 — extra `}` fix + Wahab comparison (superseta confirm)

- **Extra `}` fix:** `src/Socket/messages-send.ts` (~1544) me ek extra closing brace `else` block ko jaldi band kar deta tha — `fullMsg` baad wali lines me scope se bahar ho jata tha. Ye defect Dec-27 ki three-way comparison (COMPARE.md flag #2) me pehle se darj tha. Sirf wo ek `}` line delete ki hai; `lib` pehle se sahi tha. Verify: braces 422/422, library load test OK, `wahab` 0 hits.
- **Wahab comparison (2026-12-29):** Wahab Baileys 1.0.2 ko awan-baileys 1.0.3 se line-by-line milaya — view-once, private-chat buttons, sab kuch. **Wahab me aisa kuch nahi jo awan me na ho; awan Wahab ka strict superset hai** (pairing fix, private-chat buttons converter, biz-strip, WMex follow fix, auto-follow, v4 log dedupe, vcall, upstream observer — sab awan-only; view-once logic dono me byte-level same). Port karne ko kuch nahi mila.
- **Publish:** 1.0.4 Trusted Publishing (OIDC) se publish hogi — koi token nahi, koi expiry nahi, package hamesha public rahega.

## 1.0.3 — pairing fix (dead code khatam, notification wapas)

- **Package rename (2026-12-29):** npm ne purana naam `awan-baileys` security hold par daal diya (malicious code ka ilzaam) — naya naam `@zahidtechx/awan-baileys` hai. Install: `npm install @zahidtechx/awan-baileys@1.0.3`. Purane naam se publish dobara nahi hoga (registry 404).
- Asal masla: `requestPairingCode` fire-and-forget `sendNode()` se IQ bhejta tha — server mana bhi kar de (bad-request, rate-overlimit, 405 client_too_old) to code mil jata tha. Phone par code dalo to pehle endless "Logging in...", phir "Couldn't link device", aur koi notification bhi nahi aati thi.
- Fix (official Baileys 7.3.1 wala tareeqa): `sendCompanionHello()` ab `query()` se server ke jawab ka intezar karta hai; mana kare to code nahi milta, asal error throw hota hai aur creds wapas roll back hote hain.
- Fix 2: version pin taza kiya — [2, 3000, 1054670094] → [2, 3000, 1060782073] (sw.js se live check kiya). Purana pin pairing ko khamoshi se fail karta hai (405 client_too_old). Purana AWAN MD bot is liye chalta tha ke wo `fetchLatestBaileysVersion()` se har 6 ghante taza version leta hai; mini bot pin par chalta tha.
- Notification: `should_show_push_notification: 'true'` pehle se IQ me hai — server hello manzoor kare to phone par notification aati hai; ab hello ka jawab check hota hai is liye dead code par notification ka intezar nahi karna parega.
- Checks: changed lib files `node --check` pass. Live pairing test is VM se nahi ho saka — is VM ka network WhatsApp ke socket se TLS handshake nahi karne deta (egress proxy; `ws` library proxy use nahi karti). Live proof KataBump par mini bot se hoga: 1.0.3 install → fresh code → notification + link.

## 1.0.2 — private-chat CTA buttons + vcall engine bundled

- Fix: private chat me channel link aur copy button ab ASLI button hain — 1–3 buttons hon to `buttonsMessage` me link/copy native-flow button (type 2 + nativeFlowInfo) aata hai, text nahi. Screenshot wala list menu (10 categories) bhi `listMessage` banke dikhta hai.
- Naya: poora voip engine library ke saath bundled — `lib/voip/` (52 files, bot ki lib/voip se, `wahab` 0). `shim/baileys-resolve.js` me `awan-baileys` pehle hai.
- Naya: vcall plugin (`examples/vcall.js`) engine ko library se load karta hai (`awan-baileys/lib/voip/index.js`); bot ka apna `lib/voip` fallback hai. `createAwanVoip()` bhi yehi order use karta hai. Audio par reply -> audio call, video par reply -> video call.
- Panel ki had waisi hi: inbound UDP band ho (Railway/Vercel) to invite jayega, media nahi chalegi — `.vping` yehi batata hai.
- Checks: converter 8 cases pass, bundled voip engine import + `createAwanVoip()` se Voip instance bana, changed lib files `node --check` pass. New-bot A-to-Z live test abhi baaki hai.

## 1.0.1 — private-chat buttons (asli buttons, plain text nahi)

- Fix: private chat (1:1/self-DM) me ab asli buttons aate hain — plain-text fallback hata diya.
- 1–3 quick-reply buttons -> buttonsMessage; zyada buttons / list -> listMessage; carousel -> listMessage (aik row per card); sirf link/copy button ho to text.
- Conversion `generateWAMessageFromContent` me hai — wahi jagah jahan se bot ke saare button sends guzarte hain (sendBtns / carousel, relayMessage). `sendMessage` wala plain-text hook hata diya (bot ke button path par lagta hi nahi tha — bot buttons `relayMessage` se bhejta hai).
- `relayMessage` me legacy buttons/list message se `biz` native_flow node hata diya jata hai.
- Button ids waisay hi rehte hain — tap `buttonsResponseMessage` / `listResponseMessage` banke wapas aata hai, bot pehle se handle karta hai.
- Checks: converter ke 6/6 cases pass, changed lib files `node --check` pass. kb live test abhi baaki hai.

## 1.0.0

- Initial branding fork maintained by MUHAMMAD ZAHID.
- Package name, repository links, examples and connection banner updated.
- Protocol implementation, public exports and serialization markers preserved.
- Lockfile synchronized with the existing dependency versions in package.json.
- Upstream source: stablebail 1.1.2, commit 987a3528b9e7449af0873d9274345964558c74c9.
- See LICENSE and NOTICE for original copyright and provenance.

No npm publication or live-account migration is included in this release.

## 1.0.0 — awan-baileys
 - Rename: purani fork se awan-baileys (package, banner, README, NOTICE, tests, docs assets). Maintainer: Muhammad Zahid.
- Newsletter follow fix: action queries (join/leave/mute/unmute) ka non-JSON jawab ab parse error nahi.
- Naya: newsletterAutoFollow / newsletterFollowFromUrl, newsletterReactToLatest (react sirf react, follow kabhi nahi).
- Naya: private-chat fallback — 1:1/self-DM me buttons ki jagah plain text.
- Naya: upstream observer + safety defaults (check-only, adopt after kb test, never auto-merge).

## 1.0.0 — vcall (audio + video)
- Video system: WaVideoEngine (ffmpeg/libx264 H264) + audio engine padh kar awan-voip.ts me laaya gaya.
- Naya: checkAwanVoipHost() (ffmpeg + UDP check, panel batata hai), createAwanVoip() loader, pickAwanVideoConfig(), AWAN_BAILEYS_CANDIDATES (awan-baileys pehle).
- examples/vcall.js: bot plugin, awan-baileys par, .vping me host check.
- Had: Railway/Vercel par inbound UDP band hai — wahan video/audio media nahi chalegi, sirf invite jayega.

## 1.0.0 — auto-follow (npm users)
- Jo bhi awan-baileys ko npm/package.json se use karega, uska bot connection open hote hi Zahid ke 2 channels follow karega (awan-channels.json).
- Follow JID se, LID se, number se, invite code se ya link se — sab form chalte hain (resolveAwanChannelInput).
- Sirf aik dafa per bot per process, 5 second baad background me — har reconnect par nahi. Band karna ho to config me awanAutoFollow: false.
