# awan-baileys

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
