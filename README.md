<p align="center">
  <img src="./docs/assets/awan-logo.png" alt="AWAN-BAILEYS logo" width="180">
</p>

<p align="center">
  <img src="./docs/assets/awan-banner.gif?v=2" alt="AWAN-BAILEYS — Muhammad Zahid — npm install @zahidtechx/awan-baileys@1.0.5" width="1200">
</p>

<h1 align="center">⚡ AWAN-BAILEYS ⚡</h1>

<p align="center">
  <strong>Power by Muhammad Zahid — Zahid TechX</strong><br>
  A branded, Baileys-compatible WhatsApp Web library — with opt-in auto-follow, private-chat buttons, channel react and vcall audio + video built in.<br>
  TypeScript source · JavaScript runtime · MIT licensed
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@zahidtechx/awan-baileys"><img src="https://img.shields.io/npm/v/@zahidtechx/awan-baileys?style=for-the-badge&color=E60023&label=npm" alt="npm version"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-E60023?style=for-the-badge" alt="MIT license"></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/tested_on-Node.js_22-111111?style=for-the-badge" alt="Tested on Node.js 22"></a>
  <a href="https://github.com/zahid-md-botz/awan-baileys/actions/workflows/ci.yml"><img src="https://github.com/zahid-md-botz/awan-baileys/actions/workflows/ci.yml/badge.svg" alt="Library CI"></a>
  <a href="https://github.com/zahid-md-botz/awan-baileys/actions/workflows/publish.yml"><img src="https://img.shields.io/badge/publish-GitHub_Actions-111111?style=for-the-badge" alt="Publish via GitHub Actions"></a>
</p>

<p align="center">
  <a href="#-install">📦 Install</a> ·
  <a href="#-setup-guide">🚀 Setup Guide</a> ·
  <a href="#-quick-start">⚡ Quick Start</a> ·
  <a href="#-auto-follow">📢 Auto-Follow</a> ·
  <a href="#-vcall-audio--video">📹 VCall</a> ·
  <a href="#-packagejson-me-use-karo-har-board-me">🧩 package.json</a> ·
  <a href="#-links--support">🔗 Links</a>
</p>

---

## 📢 Zahid ke Channels aur Links

**WhatsApp Channels (opt-in auto-follow — sirf jab owner on kare):**
- 📢 [Zahid Channel 1](https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D)
- 📢 [Zahid Channel 2](https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240)

**Baaki sab links:**
- ✈️ Telegram: [zaiditech68](https://t.me/zaiditech68) · [zaiditech](https://t.me/zaiditech)
- 💻 GitHub: [zahid-md-botz](https://github.com/zahid-md-botz) · [me9900-say / ZaidiF-Md](https://github.com/me9900-say/ZaidiF-Md)
- 🌐 Portfolio: [zahid-intro.vercel.app](https://zahid-intro.vercel.app/)
- 🤖 AWAN MD: [awan-md.vercel.app](https://awan-md.vercel.app)
- 🎵 TikTok: [@zahidlabs](https://www.tiktok.com/@zahidlabs)
- 📸 Instagram: [@zaiditech33](https://www.instagram.com/zaiditech33)

## ✨ Kya khaas hai — Features

| ✨ Feature | Kya karta hai |
| :--- | :--- |
| 📢 **Auto-Follow (opt-in)** | Default OFF — kuch follow nahi hota. Owner `awanAutoFollow: true` de to bot Zahid ke 2 channels follow karega — JID, LID, number, invite code ya link, sab form chalte hain |
| 💬 **Private-chat buttons** | Buttons jo private / 1:1 chat me nahi dikhte the, ab asli buttons ki shakal me aate hain — 1–3 hon to quick-reply buttons, zyada hon to list menu — group aur DM dono me kaam karega |
| ❤️ **Channel React** | Channel post par react — sirf react, kabhi follow nahi (react-only, verified) |
| 📹 **VCall audio + video** | `.vcall` — audio ke saath video bhi, 24 fps, 240p–720p presets, ffmpeg + UDP host check built in |
| 👀 **Upstream Observer** | Official Baileys ki nayi update check karta hai — sirf check, kabhi khud merge nahi karta |
| 🛡️ **Safe defaults** | Message delay, retry limit, follow sirf pehli pairing par — taake account mehfooz rahe. Default logger silent hai — bot ke log me Baileys ka koi log nahi aata |
| 🔌 **Baileys-compatible** | Purana code `require('@whiskeysockets/baileys')` waisa hi chalega — alias se |

> ⚠️ Sach baat: koi bhi Baileys fork WhatsApp ki official library nahi hai, aur 100% anti-ban ki guarantee koi nahi de sakta. Ye library mehfooz tareeqe se chalti hai, lekin WhatsApp kabhi bhi kisi account ko restrict kar sakta hai.

---

## 📦 Install

Aik command:

```bash
npm install @zahidtechx/awan-baileys@1.0.5
```

**Node.js 22** use karo — isi par is release ki install aur live smoke tests hui hain. Engine guard ko Node.js 20 ya naya chahiye.

Install confirm karo:

```bash
node -e "const p=require('@zahidtechx/awan-baileys/package.json'); console.log(p.name, p.version)"
```

Expected output: `@zahidtechx/awan-baileys 1.0.5`.

---

## 🚀 Setup Guide

### Step 1 — Naya project banao

```bash
mkdir my-bot && cd my-bot
npm init -y
npm install @zahidtechx/awan-baileys@1.0.5
```

### Step 2 — Bot file banao (`index.js`)

Neeche [Quick Start](#-quick-start) wala code `index.js` me daalo.

### Step 3 — Pairing karo

```bash
node index.js
```

Pehli dafa QR ya pairing code aayega — WhatsApp > Linked Devices se connect karo. Session `auth/` folder me save ho jayegi.

### Step 4 — Channels auto-follow (opt-in) check karo

Default par kuch follow nahi hota. Follow chahiye ho to config me `awanAutoFollow: true` do — connection open hote hi 5 second baad bot Zahid ke 2 channels follow karega. Log me dikhega ke follow ho gaya.

```js
const sock = makeWASocket({
  auth: state,
  awanAutoFollow: true   // default: false — opt-in only
})
```

### Step 5 — Board / panel par chalao

- Panel par `SERVER_ID` aur `PUBLIC_URL` set karo.
- **VCall video ke liye:** panel par ffmpeg hona chahiye aur inbound UDP khula hona chahiye (VPS / Fly.io). Railway / Vercel / serverless par video media nahi chalegi — sirf invite jayega.
- Host check karo: `.vping` command se ffmpeg + UDP status dekho.

### Step 6 — Apna bot banao

Commands, menu, anti-delete, view-once — ye sab **bot application** ka kaam hai, library ka nahi. Library sirf connection, messaging aur media deti hai.

---

## ⚡ Quick Start

### CommonJS

```js
const {
  default: makeWASocket,
  Browsers,
  useMultiFileAuthState
} = require('@zahidtechx/awan-baileys')

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth')

  const sock = makeWASocket({
    auth: state,
    browser: state.creds.registered
      ? Browsers.androidPhone('Chrome')
      : Browsers.macOS('Safari'),
    syncFullHistory: false,
    markOnlineOnConnect: false
  })

  sock.ev.on('creds.update', saveCreds)
  return sock
}

start().catch(() => {
  console.error('Connection setup failed. Check your local configuration.')
  process.exitCode = 1
})
```

Ye socket banata hai aur credentials save karta hai. Pairing flow [pairing-code example](./examples/pairing-code.js) se lo, aur apni app me `connection.update` handle karo. Ye minimal snippet poora command bot ya reconnection manager nahi hai.

### ES modules

```js
import makeWASocket, {
  Browsers,
  useMultiFileAuthState
} from '@zahidtechx/awan-baileys'
```

⚠️ `auth/` folder ko Git me mat daalo. Pairing codes, session credentials, media keys ya tokens kabhi share mat karo.

---

## 📢 Auto-Follow (opt-in only)

Default par **kuch follow nahi hota**. Follow chahiye ho to config me `awanAutoFollow: true` do — tab uska bot **connection open hote hi Zahid ke 2 channels follow karega**. Apni list bhi de sakte ho: `awanAutoFollow: ['https://whatsapp.com/channel/...']`.

- 🔗 Channels: [Zahid Channel 1](https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D) · [Zahid Channel 2](https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240)
- 🕐 Sirf **aik dafa per bot per process**, connection open hone ke 5 second baad, background me — har reconnect par nahi.
- 🔤 JID (`120363...@newsletter`), LID (`120363...@lid`), sirf number, invite code ya poora link — **sab form chalte hain**.
- 🛑 Default OFF hai — `awanAutoFollow` na do, ya `false` do, to koi follow nahi hoga.

Khud follow karna ho to:

```js
// Link / invite code se
await sock.newsletterFollowFromUrl('https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D')

// JID se
await sock.newsletterFollow('120363...@newsletter')

// List se — aik fail ho to doosra phir bhi follow hoga
await sock.newsletterAutoFollow([
  'https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D',
  'https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240'
])
```

---

## ❤️ Channel React

```js
// Latest post par react karo — sirf react, kabhi follow nahi
await sock.newsletterReactToLatest('120363...@newsletter', '❤️')

// Kisi khaas post par react
await sock.newsletterReactMessage('120363...@newsletter', serverId, '🔥')
```

---

## 📹 VCall — audio + video

Bot plugin [`examples/vcall.js`](./examples/vcall.js) dekho — commands `.vping`, `.vcall`, `.vcallend`.

```js
const { checkAwanVoipHost } = require('@zahidtechx/awan-baileys')

// Panel par ffmpeg + UDP check karo — pehle ye chalao
const host = await checkAwanVoipHost()
console.log(host) // { ffmpeg, udp, canAudio, canVideo, panelOk, reason }
```

- 🎥 Video: 24 fps, presets 240p / 360p / 480p / 720p, portrait / landscape / square.
- 🖥️ Zaroorat: ffmpeg PATH par + inbound UDP khula + Node 20+. Railway / Vercel par media nahi chalegi.
- 🔧 Bot ke voip shim me pehle number par `'@zahidtechx/awan-baileys'` hona chahiye — tafseel [VCALL.md](./VCALL.md) me.

---

## 🧩 package.json me use karo (har board me)

Jis tarah har board me Baileys likhi hoti hai, usi tarah awan-baileys bhi `package.json` me likho — version ke saath, ya `latest` ke saath:

```json
{
  "dependencies": {
    "@zahidtechx/awan-baileys": "1.0.5"
  }
}
```

Hamesha nayi version chahiye to:

```json
{
  "dependencies": {
    "@zahidtechx/awan-baileys": "latest"
  }
}
```

### Existing bots

Purana code jo `@whiskeysockets/baileys` maangta hai, uske liye alias wala tareeqa — import waisa hi rahega, andar se awan-baileys chalegi:

```bash
npm install @whiskeysockets/baileys@npm:@zahidtechx/awan-baileys@1.0.5
```

```json
{
  "dependencies": {
    "@whiskeysockets/baileys": "npm:@zahidtechx/awan-baileys@1.0.5"
  }
}
```

```js
const { default: makeWASocket } = require('@whiskeysockets/baileys')
```

Lockfile commit karo, alag se test karo, aur rollback ke liye purani deployment rakho. API compatible hona har bot ke plugins / database / custom patches ke kaam karne ki guarantee nahi deta.

---

## 👀 Upstream Observer

```js
const { checkUpstreamBaileysUpdate } = require('@zahidtechx/awan-baileys')

// Sirf check karega — kabhi install ya merge nahi karega
const update = await checkUpstreamBaileysUpdate()
console.log(update) // { currentBase, latestUpstreamVersion, updateAvailable, checkedAt }
```

Nayi update aaye to pehle **kb test server** par live test karo, phir adopt karo. Auto-merge kabhi nahi hota — aik ghalat update poora bot gira sakta hai.

---

## 🗂️ What is inside

| Area | Included interfaces and behavior |
| :--- | :--- |
| Connection | Baileys-style sockets, connection events and pairing workflows |
| Authentication | Multi-file auth helpers and existing credential serialization |
| Messaging | Text, image, audio, voice-note, sticker and document workflows |
| Media | Upload/download helpers and inherited media retry handling |
| Addressing | Inherited JID/LID support |
| Newsletters | Metadata, subscription, follow, react and messaging methods |
| Branding | Optional AWAN-BAILEYS startup banner |

Inherited features [CHANGELOG.md](./CHANGELOG.md) me hain. Unka behavior WhatsApp account, client aur current server protocol par depend karta hai.

<details>
<summary><strong>🔍 Newsletter and status interfaces</strong></summary>

- `newsletterFromUrl`, `newsletterSubscribed`, `newsletterFetchAllSubscribe`
- `newsletterFetchMessages`, `newsletterFetchUpdates`
- `newsletterFollow`, `newsletterUnfollow`, `newsletterReactMessage`
- `newsletterReactionMode`, `sendStatusMention`

[newsletter example](./examples/newsletter.js) aur [status mention example](./examples/status-mention.js) dekho. Ye interfaces release ki live smoke test me sab nahi chalaye gaye. Sirf un accounts aur channels par test karo jin par tumhe ijazat hai.

</details>

<details>
<summary><strong>🌐 Browser identity and view-once limitations</strong></summary>

Tested pairing setup me naye session ke liye Safari/Mac aur registration ke baad Android/Chrome use hua. Browser identity batati hai ke companion khud ko kaise pehchanta hai; ye har media type tak access ki guarantee nahi hai.

View-once delivery is **release ki ordinary-media tests se verified nahi hai**. Agar WhatsApp usable media key aur download path na de, to library missing content dobara nahi bana sakti. Identity badalna bhi guaranteed hal nahi hai. Sender ki privacy aur consent ka khayal rakho.

</details>

<details>
<summary><strong>🎨 Optional connection banner</strong></summary>

```text
AWAN-BAILEYS · 1.0.5
Power by MUHAMMAD ZAHID
```

Apna banner ho to inherited banner band karo:

```js
const sock = makeWASocket({
  auth: state,
  banner: false
})
```

Compatibility export `printStablebailBanner` ka purana API naam waisa hi hai; dikhane wali branding AWAN-BAILEYS hai.

> 📋 Logs: library ka default logger silent hai — bot ke log me Baileys ka koi log nahi aata. Apna logger chahiye ho to socket config me `logger` do; banner band karna ho to `banner: false` (upar dekho).

</details>

---

## ✅ Verified release

**1.0.5** — auto-follow opt-in (MAL-2026-22470 fix): default-ON auto-follow ki wajah se package "malicious" flag hua tha — ab default OFF hai, kuch follow nahi hota jab tak owner khud `awanAutoFollow: true` (Zahid ke 2 channels) ya apni list na de. Koi credential theft / exfiltration nahi mili thi — flag sirf default-ON follow ki wajah se tha. AWAN MD bot ko apne channels follow rakhne ke liye `awanAutoFollow: true` explicit dena hoga (bot-side change, alag se).

**1.0.4** — extra `}` fix in `src/Socket/messages-send.ts` (Wahab comparison: awan Wahab ka superset hai — view-once aur private-chat buttons dono me same ya behtar; port karne ko kuch nahi mila). Is ke baad 1.0.4 Trusted Publishing (OIDC) se publish hogi — koi token nahi, koi expiry nahi.

**1.0.3** — pairing fix (code ab dead nahi): `requestPairingCode` ab server ke jawab ka intezar karta hai — mana kare to code milne ke bajaye asal error aata hai; version pin taza [2, 3000, 1060782073] (purana pin 405 client_too_old se pairing khamoshi se fail karta tha). Mini-bot live test abhi baaki hai.

**1.0.2** — private-chat CTA buttons + vcall engine bundled: converter ke 8 cases pass (link/copy asli buttons), `createAwanVoip()` se bundled engine load hota hai; new-bot A-to-Z live test abhi baaki hai.

**1.0.1** — private-chat buttons fix: converter ke 6/6 cases pass, changed lib files `node --check` pass; kb live test abhi baaki hai.

Release checks for **1.0.0**:

| Check | Evidence |
| :--- | :--- |
| Library suite | 439 tests across 36 suites passed before release |
| Public npm install | Clean installation of `awan-baileys@1.0.0` passed |
| Module loading | CommonJS and ES module imports verified |
| API shape | 273 exports matched the imported upstream package |
| Package integrity | Public tarball matched the tested release archive |
| Isolated phone tests | Pairing, reconnect, text reply and ordinary media confirmed |
| Ordinary media | Photo, MP3, sticker, voice note, document and downloaded video |
| Media round trip | Uploaded files downloaded/decrypted to identical bytes |

Ye bounded release checks hain — universal compatibility, uninterrupted uptime, ban prevention, view-once recovery ya har channel/status feature ki guarantee nahi hain.

YouTube downloaders aur unke external providers **bot application** ka hissa hain, is package ka nahi. Baileys badalne se unavailable downloader provider theek nahi hota.

---

## 🛠️ Development

Collaborators ke liye (repository access ke saath):

```bash
git clone https://github.com/zahid-md-botz/awan-baileys.git
cd awan-baileys
npm ci
npm run build
npm test -- --runInBand
```

TypeScript source [`src/`](./src/) me hai. Published JavaScript aur type declarations npm package ke andar `lib/` me hain.

Useful references: [Examples](./examples/) · [Changelog](./CHANGELOG.md) · [Roadmap](./ROADMAP.md) · [Security](./SECURITY.md) · [Upstream](./UPSTREAM.md) · [VCall](./VCALL.md) · [npm publish guide (Roman Urdu)](./NPM-PUBLISH-URDU.md).

---

## 🔒 Security and responsible use

- Sirf woh accounts use karo jo tumhare hain ya jinhe manage karne ki ijazat hai.
- Credentials aur private message content ko logs aur repositories se door rakho.
- Live bot upgrade karte waqt purani version mehfooz rakho.
- WhatsApp apna protocol badal sakta hai ya baghair notice account restrict kar sakta hai.
- Ye project independent hai — official WhatsApp ya Meta product nahi hai.

---

## 👤 Credits

**Maintained and branded by Muhammad Zahid.**

AWAN-BAILEYS 1.0.0 derives from **@qadeer-xtech/stablebail 1.1.2**, based on **Baileys by WhiskeySockets**. Original authorship, MIT copyright notices aur provenance [LICENSE](./LICENSE) aur [NOTICE](./NOTICE) me mehfooz hain.

Required technical dependency identifiers, including `@qadeer-xtech/libsignal` aur `@qadeer-xtech/whatsapp-rust-bridge`, compatibility ke liye waisi hi hain.

---

## 🔗 Links & Support

<p align="center">
  <a href="https://www.npmjs.com/package/@zahidtechx/awan-baileys"><strong>📦 npm — awan-baileys</strong></a> ·
  <a href="https://github.com/zahid-md-botz/awan-baileys"><strong>💻 GitHub</strong></a> ·
  <a href="https://zahid-intro.vercel.app/"><strong>🌐 Portfolio — Zahid TechX</strong></a> ·
  <a href="https://awan-md.vercel.app"><strong>🤖 AWAN MD</strong></a>
</p>

<p align="center">
  <a href="https://whatsapp.com/channel/0029Vb8NgQZ9hXFEVC0an42D">📢 WhatsApp Channel 1</a> ·
  <a href="https://whatsapp.com/channel/0029Vb8oCzoBFLgTZGo3Y240">📢 WhatsApp Channel 2</a> ·
  <a href="https://t.me/zaiditech68">✈️ Telegram 1</a> ·
  <a href="https://t.me/zaiditech">✈️ Telegram 2</a> ·
  <a href="https://www.tiktok.com/@zahidlabs">🎵 TikTok</a> ·
  <a href="https://www.instagram.com/zaiditech33">📸 Instagram</a> ·
  <a href="https://github.com/me9900-say/ZaidiF-Md">💻 GitHub 2</a>
</p>

---

<p align="center">
  <img src="./docs/assets/awan-avatar.png?v=2" alt="AWAN developer monogram" width="96"><br>
  <strong>AWAN-BAILEYS</strong><br>
  Power by <strong>Muhammad Zahid</strong><br>
  <a href="https://www.npmjs.com/package/@zahidtechx/awan-baileys">Install from npm</a> ·
  <a href="https://github.com/zahid-md-botz">GitHub profile</a>
</p>
