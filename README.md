# CekPenipu 🛡️ — AI Scam-Message Detector

> **Ringkasan Indonesia:** CekPenipu adalah aplikasi web untuk memeriksa apakah sebuah pesan (WhatsApp / SMS / Telegram) adalah penipuan. Tempel pesannya, langsung dapat verdict (Aman / Mencurigakan / Penipuan), skor risiko 0–100, dan penjelasan tiap tanda bahaya — semuanya berjalan di browser, tanpa akun dan tanpa API key. Dibuat untuk **SLAY HACKS 2026**.

**CekPenipu** is a client-side scam-message detector for Indonesian and English messages. Paste a suspicious chat message (WhatsApp, SMS, Telegram) and instantly get a verdict — **Safe / Suspicious / Scam** — a 0–100 risk score, highlighted red flags inside the original message, and a plain-language explanation for every flag.

Built for **SLAY HACKS 2026** (Devpost). No account, no server, no API key required for the demo.

## The Problem

Online scams are rampant in Indonesia: fake couriers, "mum asks for credit" ("mama minta pulsa"), fake wedding-invitation APKs, fake giveaways, fake job offers, and bank/OTP phishing. Victims usually have seconds to decide whether a message is real. CekPenipu gives them an instant, explainable second opinion — before they click, pay, or share an OTP.

## How It Works

A transparent, rule-based classifier (`classifier.js`) scores a message against **40+ weighted patterns** in Indonesian and English:

| Pattern family | Examples |
|---|---|
| Shortened / suspicious links | `bit.ly`, `.xyz` / `.top` domains, look-alike bank domains |
| Malware delivery | `.APK` files, "download & install" instructions, invitation + `.APK` combo |
| Credential theft | OTP / verification-code requests, "account blocked / suspended" threats |
| Social engineering | "Mum asks for credit", fake-family impersonation, fake emergencies |
| Money extraction | Admin / registration fees, "parcel held at customs — pay now", fast-cash loans |
| Bait | Prize / giveaway wins, big-salary job offers, "guaranteed profit" investments |
| Pressure tactics | Urgency words, countdowns ("within 24 hours"), forced verification |

**Scoring:** each matched pattern adds its weight (capped at 100).

- **≥ 70 → 🚨 Scam** · **40–69 → ⚠️ Suspicious** · **< 40 → ✅ Safe**

Every flag carries its own weight and explanation, so the verdict is fully auditable — no black box. The classifier is a separate module (`classifier.js`) with a Node test harness (`test-classifier.js`), so the scoring logic can be unit-tested independently of the UI.

## Features

- 🇮🇩 / 🇬🇧 **Bilingual UI** — full ID/EN toggle; labels, explanations, and examples all switch language.
- **Explainable results** — risk gauge, verdict badge, per-flag weight + reason, and the exact words that triggered each flag highlighted in the original message.
- **12 one-click test examples** — 6 Indonesian scams, 2 English scams, 3 legitimate messages, 1 borderline case. Every example produces its expected verdict (verified by the test harness).
- **Check history** — stored in `localStorage` on the device only; click an entry to re-check it, delete individual entries, or clear all.
- **Copy result** — one click copies a text summary of the verdict and flags.
- **100% private** — the message never leaves the browser. No tracking, no backend.
- **Zero build step** — plain HTML/CSS/JS, mobile-first and responsive.

## Run Locally

```bash
# Option 1 — static server (recommended)
cd slayhacks-cekpenipu
python3 -m http.server 8000
# open http://127.0.0.1:8000

# Option 2 — open the file directly
# double-click index.html (examples are embedded, so file:// works too)
```

Run the classifier tests:

```bash
node test-classifier.js
# Expected: 18/18 PASS, 0 FAIL (12 built-in examples + 6 extra cases)
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository (e.g. `cekpenipu`).
2. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch**, select `main` and `/ (root)`.
3. Your site will be live at `https://<username>.github.io/cekpenipu/`.

No build step, no environment variables — the site is fully static.

## File Structure

```
slayhacks-cekpenipu/
├── index.html          # App markup (header, checker, result card, history)
├── style.css           # Mobile-first styles, no framework
├── app.js              # UI logic: i18n, examples, history, copy, highlighting
├── classifier.js       # Pattern-based classifier (browser + Node, UMD)
├── examples.json       # 12 built-in examples + 6 extra test cases
├── test-classifier.js  # Node test harness — prints PASS/FAIL per case
├── screenshots/        # Desktop + mobile screenshots of the app
├── README.md
└── LICENSE             # MIT
```

## Roadmap (Future Work)

- **Optional LLM analysis (bring-your-own-key):** an opt-in "AI second opinion" that sends the message to a user-supplied LLM API key for nuanced cases (e.g. novel scam wording the rules miss). The rule-based classifier stays the default and the demo never requires a key.
- **Crowd-sourced pattern updates:** a community pattern list (JSON) that can be refreshed without code changes.
- **More languages:** Malay and Tagalog pattern packs (same scam families, different wording).
- **Shareable report link:** encode a checked message + verdict into a URL so users can warn family members.
- **Browser extension:** right-click any selected chat text → "Check with CekPenipu".

## Test Results

```
CekPenipu classifier test
Total cases: 18 (12 built-in + 6 extra)
Result: 18/18 PASS, 0 FAIL
ALL TESTS PASSED ✔
```

## License

MIT © 2026 Gilang Muamal Fauzi. See [LICENSE](LICENSE).
