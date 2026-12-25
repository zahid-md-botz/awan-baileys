# AWAN-BAILEYS — vcall (audio + video)

## Video system kahan se aaya
Bot ki `lib/voip` padhi gayi (62 files):
- `media/WaVideoEngine.js` — ffmpeg -> libx264 baseline H264, 24fps, scale/pad, IDR keyframes
- `media/WaAudioEngine.js` — ffmpeg decode -> opus (WASM audio-codec)
- `media/h264.js`, `call/WaCallMediaSession.js`, `signaling/*`
- `relay/WaManualRelay.js` — node:dgram UDP4, DTLS, SCTP, STUN
- `index.js` — video presets (240p-720p), upgradeToVideo, peer_video

Doosri Baileys me sirf audio tha — video wala hissa yahan laaya gaya hai.
Poora 62-file engine library me copy nahi kiya (ffmpeg + opus + UDP relay
hai, bot ke `lib/voip` me rehta hai). Library deti hai:
- `src/Utils/awan-voip.ts` — video config, host check, voip loader
- `examples/vcall.js` — bot plugin (.vping / .vcall / .vcallend), awan-baileys par

## Panel ki had — zaroor padho
Media UDP par chalta hai. Jis panel par inbound UDP band hai (Railway,
Vercel, serverless) wahan call ka invite jayega lekin awaaz/video kabhi
nahi chalegi. Chahiye: (1) inbound UDP khula, (2) ffmpeg PATH par,
(3) Node 20+. `checkAwanVoipHost()` boot / .vping par yehi batata hai.

## Voip shim fix (bot me 1 line)
Bot ki `lib/voip/shim/baileys-resolve.js` me candidates ye the:
`baileys, wahab-baileys, @adiwajshing/baileys, @itsliaaa/baileys` —
`awan-baileys` tha hi nahi, is liye voip awan-baileys ko pakadta hi nahi tha.
Us file me pehle number par `'awan-baileys'` daalo. Library me yehi
order `AWAN_BAILEYS_CANDIDATES` me hai.

## Use
Video/audio par reply karke: `.vcall 923001234567` | `.vcall ... audio` |
`.vcall ... once` | band: `.vcallend`. Max 5 aik saath, gap 1500ms.
