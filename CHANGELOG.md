# awan-baileys

## 1.0.0

- Initial branding fork maintained by MUHAMMAD ZAHID.
- Package name, repository links, examples and connection banner updated.
- Protocol implementation, public exports and serialization markers preserved.
- Lockfile synchronized with the existing dependency versions in package.json.
- Upstream source: stablebail 1.1.2, commit 987a3528b9e7449af0873d9274345964558c74c9.
- See LICENSE and NOTICE for original copyright and provenance.

No npm publication or live-account migration is included in this release.

## 1.0.0 — awan-baileys
- Rename: wahab-baileys -> awan-baileys (package, banner, README, NOTICE, tests, docs assets). Maintainer: Muhammad Zahid.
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
