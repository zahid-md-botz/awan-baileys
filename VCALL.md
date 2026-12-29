# AWAN-BAILEYS — vcall (audio + video)

## Video system — engine library ke saath bundled hai (1.0.2)
Poora voip engine ab awan-baileys ke saath aata hai — `lib/voip/` (52 files,
bot ki `lib/voip` se liye gaye, `wahab` naam 0):
- `media/WaVideoEngine.js` — ffmpeg -> libx264 baseline H264, 24fps, scale/pad, IDR keyframes
- `media/WaAudioEngine.js` — ffmpeg decode -> opus (WASM audio-codec)
- `media/h264.js`, `call/WaCallMediaSession.js`, `signaling/*`
- `relay/WaManualRelay.js` — node:dgram UDP4, DTLS, SCTP, STUN
- `index.js` — video presets (240p-720p), upgradeToVideo, peer_video
- `shim/baileys-resolve.js` — `@zaidi-techx/awan-baileys` PEHLE dhoondhta hai

Koi bhi bot jo awan-baileys install kare, usko alag se `lib/voip` copy
nahi karna — vcall plugin (`examples/vcall.js`) engine ko library se hi
load kar leta hai (`awan-baileys/lib/voip/index.js`), aur agar bot ke
paas apna `lib/voip` ho to wo fallback hai. `createAwanVoip()` bhi yehi
order use karta hai.

## Use
Audio wale message par reply karke: `.vcall 923001234567` — audio call.
Video wale par reply karke: `.vcall 923001234567` — video call.
`.vcall ... audio` (sirf audio) | `.vcall ... once` (aik dafa) |
band: `.vcallend`. Max 5 aik saath, gap 1500ms.
`.vping` — plugin load + ffmpeg/UDP/audio/video status batata hai.

## Panel ki had — zaroor padho
Media UDP par chalta hai. Jis panel par inbound UDP band hai (Railway,
Vercel, serverless) wahan call ka invite jayega lekin awaaz/video kabhi
nahi chalegi. Chahiye: (1) inbound UDP khula, (2) ffmpeg PATH par,
(3) Node 20+. `checkAwanVoipHost()` boot / .vping par yehi batata hai.
