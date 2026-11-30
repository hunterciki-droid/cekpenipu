# Devpost Submission Draft — CekPenipu (SLAY HACKS 2026)

> Status: DRAFT — fill in the [PLACEHOLDER] URLs after the repo is created, the site is deployed to GitHub Pages, and the demo video is uploaded to YouTube.
> Devpost project: submit under "Gilang Muamal fauzi". Deadline: 7 Dec 2026, 5:00 PM ET.

---

## Project title

**CekPenipu — AI Scam-Message Detector**

## Tagline / Elevator pitch (one line)

Paste a suspicious chat message, get an instant, explainable verdict — Scam, Suspicious, or Safe — before you click, pay, or share an OTP.

## Inspiration / Problem

Online scams are rampant in Indonesia, and they arrive as ordinary chat messages: a fake courier asking you to pay "customs fees" through a strange link, a "mum asks for credit" message from an unknown number, a wedding-invitation APK that is actually malware, a giveaway win that demands an "admin fee", a too-good job offer, or a bank warning that pressures you to hand over your OTP.

Victims usually have seconds to decide whether a message is real — and the scammers know it. Existing scam checkers are mostly English-only, require an account, or send your message to a server. People in Indonesia needed a tool that speaks their language, works instantly, and never uploads their private chats anywhere.

## What it does

CekPenipu is a web app that checks any WhatsApp, SMS, or Telegram message (Indonesian or English) and returns:

- **A verdict:** ✅ Safe / ⚠️ Suspicious / 🚨 Scam
- **A risk score from 0–100**, shown on a clear gauge
- **Highlighted red flags** — the exact words and phrases in the original message that triggered the warning
- **A plain-language explanation for every flag**, including its weight, so the verdict is fully auditable
- **Recommended next steps** (block / report the sender, never share an OTP, etc.)

Extra features:

- **Bilingual UI (ID/EN)** — one toggle switches all labels, explanations, and examples
- **12 one-click test examples** — real-world Indonesian scams (fake giveaway, "mama minta pulsa", fake customs parcel, wedding APK, fake job, bank/OTP phishing), English scams, legitimate messages, and one borderline case
- **Check history** stored only on the user's device (localStorage)
- **Copy result** — one click copies a text summary to warn family members
- **100% private** — the message never leaves the browser. No account, no server, no API key, no tracking.

## How we built it / AI implementation

The core is a **transparent, rule-based AI classifier** (`classifier.js`) written from scratch for this hackathon:

- **40+ weighted patterns** covering the scam families most common in Indonesia and globally: shortened/suspicious links, `.APK` malware delivery, OTP/credential theft, family impersonation and fake emergencies, money extraction (admin/registration fees, fake customs holds, fast-cash loans), bait (prizes, big-salary jobs, "guaranteed profit"), and pressure tactics (urgency, countdowns).
- **Bilingual pattern packs** — every pattern family exists in Indonesian and English.
- **Explainable by design** — each matched pattern adds its weight to the 0–100 score (≥70 = Scam, 40–69 = Suspicious, <40 = Safe) and carries its own human-readable explanation. There is no black box: users can see exactly *why* a message was flagged.
- **Tested like real software** — the classifier is a standalone module with a Node test harness (`test-classifier.js`). All 18 test cases (12 built-in examples + 6 extra cases) pass: every scam is caught, every legitimate message stays Safe, and the borderline case lands exactly in Suspicious.
- **Zero build step** — plain HTML/CSS/JS, mobile-first and responsive, deployable to GitHub Pages as-is. The demo runs entirely client-side, so it works with no backend and no API key.
- **Roadmap:** an opt-in LLM "second opinion" (bring-your-own-key) for novel scam wording the rules miss — the rule-based classifier stays the default, and the demo never requires a key.

## Challenges we ran into

- **False positives on everyday words.** Indonesian words like "segera" ("soon") appear in innocent messages ("your order will arrive soon"), so urgency patterns had to be narrowed to avoid flagging legitimate delivery notifications.
- **Scam wording varies a lot.** The same trick ("your account will be deleted") is phrased a dozen ways, so patterns were written to tolerate words in between ("Akun WhatsApp Anda akan dihapus") instead of matching exact strings.
- **Scoring the borderline.** A vague job offer with no link and no fee should be Suspicious, not Scam — tuning the weights so that case landed at 44/100 (not 39, not 71) took several iterations of the test harness.

## Accomplishments that we're proud of

- 18/18 classifier tests passing, including zero false positives on legitimate messages.
- A verdict users can actually audit: every point of the risk score is traceable to a named pattern with an explanation.
- A tool that works for the people who need it most — in their language, on their phone, without an account or an internet round-trip for the check itself.

## What we learned

Scam detection is less about any single "smoking gun" word and more about *combinations*: a prize + a fee + a shortened link is a scam; any one of those alone might be innocent. Building the classifier as a weighted, explainable system — and testing it against real Indonesian scam texts — mattered far more than adding more patterns.

## What's next for CekPenipu

- Opt-in LLM second opinion (bring-your-own-key) for novel scam wording
- Crowd-sourced pattern updates via a community JSON list
- Malay and Tagalog pattern packs
- Shareable report links and a browser extension (right-click selected chat text → "Check with CekPenipu")

## Built With

- HTML, CSS, JavaScript (no framework, no build step)
- Node.js (classifier test harness)
- Playwright (UI screenshots)

## Links (fill in before submitting)

- Try it out (live demo): [PLACEHOLDER — GitHub Pages URL, e.g. https://hunterciki-droid.github.io/cekpenipu/]
- GitHub repo: [PLACEHOLDER — https://github.com/hunterciki-droid/cekpenipu]
- Demo video (YouTube, 2–4 min): [PLACEHOLDER]

## Screenshots (from screenshots/)

1. `01-desktop-hero.png` — desktop home, empty checker
2. `02-desktop-scam.png` — desktop Scam result (98/100, 9 red flags)
3. `03-desktop-safe.png` — desktop Safe result (0/100)
4. `04-mobile-scam.png` — mobile Scam result
5. `05-mobile-examples.png` — mobile examples
6. `06-desktop-en.png` — English UI mode
