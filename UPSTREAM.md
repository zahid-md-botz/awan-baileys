# AWAN-BAILEYS — upstream aur safety

## Sachi baat (important)
- Ye library WhatsApp ki OFFICIAL library nahi hai. Koi Baileys fork official nahi hota.
- Ye WhiskeySockets Baileys / @qadeer-xtech/stablebail 1.1.2 se li gayi hai.
- 100% anti-ban guarantee koi nahi de sakta. WhatsApp kabhi bhi account rok sakta hai.
- Safety = safe defaults: delay, retry ki had (max 2), follow sirf pehli pairing par, credentials kabhi log nahi.

## Upstream update ka tareeqa
1. `checkUpstreamBaileysUpdate()` call karo — sirf check karta hai, kuch install/merge nahi karta.
2. Nayi release mile to pehle kb par live test karo.
3. Test pass ho to hi adopt karo. Auto-merge kabhi nahi.

## Is fork me jo fixes add hain
- Naam: wahab-baileys -> awan-baileys, har jagah. Author: Muhammad Zahid.
- Newsletter follow fix (mex.ts): follow/unfollow/mute/unmute ka non-JSON jawab ab 'Failed to parse WMex response' nahi deta.
- Auto-follow: `newsletterAutoFollow(channels)` — link/invite/JID se follow, aik fail ho to baaki rukte nahi.
- Private-chat buttons fallback (private-chat.ts): 1:1/self-DM me interactive buttons ki jagah plain text, body + numbered buttons. Group waisa hi.
- Channel react: `newsletterReactMessage` maujood hai aur sirf react karta hai, kabhi follow nahi karta. Naya helper `newsletterReactToLatest(jid, reaction)` latest post par react karta hai.
