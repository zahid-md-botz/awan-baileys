# NPM par awan-baileys publish karna — Roman Urdu guide

## Pehle check kar lo
- Package ka naam `awan-baileys` npm par khaali hai (koi aur nahi le gaya).
- Version `1.0.0` hai. Pehli publish isi version par hogi.

## Step 1 — npm account banao (phone browser se)
1. Phone browser me `npmjs.com` kholo.
2. Upar `Sign Up` dabao.
3. Username likho (jaise `zahidtechx` — ye sirf tumhara account naam hai, package ka naam alag hai).
4. Email likho (wohi Gmail jo tum use karte ho), password banao.
5. `Create Account` dabao, phir email me aaya link khol kar verify karo.
6. 2FA on karna: profile -> `Two-Factor Authentication` -> Authenticator app (Google Authenticator) se scan karo. Ye zaroori hai, warna publish rokta hai.

## Step 2 — token banao (ye password jaisa hai, kisi ko mat bhejo)
1. npmjs.com par apni photo / naam dabao -> `Access Tokens`.
2. `Generate New Token` -> `Granular Access Token` chuno.
3. Token ka naam likho: `awan-baileys-publish`.
4. Expiration: `90 days` ya `No expiration` (jo tumhe theek lage).
5. Packages and scopes: `All packages` nahi — `Selected packages` me `awan-baileys` likho.
6. Permissions: `Read and write` chuno.
7. `Generate Token` dabao — token aik dafa dikhega, usko copy kar lo. Dobara nahi dikhega.

## Step 3 — token GitHub me daalo
1. GitHub par `awan-baileys` repo kholo.
2. `Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`.
3. Naam: `NPM_TOKEN`
4. Value: wo token jo copy kiya tha.
5. `Add secret` dabao.

## Step 4 — publish karo (terminal bilkul nahi chahiye)
1. GitHub repo me `Actions` tab kholo.
2. Left side `Publish` workflow chuno.
3. `Run workflow` dabao, phir dobara `Run workflow`.
4. 2-3 minute wait karo. Green tick aaye to publish ho gaya.
5. Check karo: `https://www.npmjs.com/package/awan-baileys` kholo — version 1.0.0 dikhna chahiye.

## Step 5 — test karo ke install hota hai
Kisi bhi bot me:
```
npm install awan-baileys@1.0.0
```
Ya package.json me:
```
"awan-baileys": "1.0.0"
```

## Nayi version publish karni ho to
1. `package.json` me version badhao (1.0.0 -> 1.0.1).
2. GitHub par push karo.
3. Actions -> Publish -> Run workflow. Bas.

## Ghaltiyan jo nahi karni
- Token kabhi chat, repo, ya kisi file me mat likho.
- Version dobara wohi mat rakho — npm purani version dobara publish nahi hone deta.
- Pehli publish se pehle package ka naam check kar lo — `awan-baileys` abhi khaali hai.
