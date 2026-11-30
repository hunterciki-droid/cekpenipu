# Demo Video Script — CekPenipu (SLAY HACKS 2026)

> Target length: 2–3 minutes. Language: English (on-screen UI can stay in Indonesian for the scam examples — that IS the point; narrate in English). Format: 1080p screen recording + voiceover. No music needed; keep it clean.
> Record at https://hunterciki-droid.github.io/cekpenipu/ (after Pages deploy) or from local http://127.0.0.1:8000.
> Suggested voice: same TTS pipeline as other videos, or record live. Keep narration calm and clear.

---

## Scene 0 — Hook (0:00–0:15)

**Visual:** Phone screen, a WhatsApp-style scam message arriving: "Congratulations! You won an iPhone 15 Pro! Pay Rp50.000 admin fee and click bit.ly/klaim-hadiah-2026".

**Narration:**
> "Every day, millions of Indonesians get messages like this. A prize you never entered. A small fee. A shortened link. Most people have seconds to decide — is it real?"

**On-screen text:** "1 in 3 Indonesians has received a scam message."

## Scene 1 — The problem (0:15–0:35)

**Visual:** Quick montage of the example messages inside CekPenipu (or plain text cards): fake courier "parcel held at customs", "Mum asks for credit", wedding-invitation APK, bank OTP phishing.

**Narration:**
> "Fake couriers. Family impersonation. Malware disguised as wedding invitations. Bank warnings that steal your OTP. The scams are in Indonesian — but the tools to check them are mostly English-only, need an account, or upload your private chats to a server."

## Scene 2 — The solution (0:35–0:55)

**Visual:** Open CekPenipu homepage (desktop, then switch to mobile width). Point at the tagline, the ID/EN toggle, the example chips.

**Narration:**
> "So we built CekPenipu — 'Check the Scammer'. Paste any WhatsApp, SMS, or Telegram message, in Indonesian or English, and get an instant verdict. No account, no server, no API key. Your message never leaves your browser."

## Scene 3 — Live demo: the giveaway scam (0:55–1:30)

**Visual:** Click the "Fake giveaway" example chip. The message fills the textarea. Click "Check Message". Result card animates in: 🚨 Scam, 98/100, gauge in the red.

**Narration:**
> "Here's that iPhone giveaway. CekPenipu scores it 98 out of 100 — a scam. But the important part is *why*: the exact words that triggered the warning are highlighted in the message, and every red flag is explained — a shortened link hiding the real destination, a prize plus an admin fee, and pressure to click now."

**Visual:** Scroll slowly through the red-flag list (shortened link +18, prize bait, admin fee, urgency). Show the "What you can do" advice box.

## Scene 4 — Contrast: a legitimate message (1:30–1:50)

**Visual:** Click the courier example ("Halo Kak, paket pesanan Anda sudah sampai di agen J&T Express..."). Click "Check Message". Result: ✅ Safe, 0/100.

**Narration:**
> "And a real delivery notification? Zero out of 100 — Safe. CekPenipu doesn't cry wolf: the same words that look suspicious in a scam are harmless here, because the classifier scores *combinations*, not single words."

## Scene 5 — The borderline + English mode (1:50–2:15)

**Visual:** Click the borderline job-offer example → ⚠️ Suspicious, 44/100. Then toggle EN, click the English gift-card scam → 🚨 Scam.

**Narration:**
> "A vague job offer with no company name lands in the middle — Suspicious, worth a second look. And it works in English too. Forty-plus weighted patterns, in both languages, all explainable: every point of the score traces back to a named pattern."

## Scene 6 — How it works + close (2:15–2:45)

**Visual:** Quick shot of the code (classifier.js patterns + test run: "18/18 PASS"), then back to the app on mobile. Final frame: app logo + tagline + GitHub/Pages URL.

**Narration:**
> "Under the hood it's a transparent rule-based classifier — no black box — tested against 18 real cases with zero false positives on legitimate messages. CekPenipu: check before you click. Built for SLAY HACKS 2026."

**On-screen end card:**
> CekPenipu — Check scam messages before you get fooled.
> Try it: [GitHub Pages URL] · Code: github.com/hunterciki-droid/cekpenipu

---

## Recording checklist

- [ ] Record desktop 1920×1080, browser zoom 100%, hide bookmarks bar
- [ ] Mobile shots: 390×844 viewport (or real phone screen recording)
- [ ] Each click: pause 1 second so the viewer can follow
- [ ] Show the full result card — don't cut off the red-flag list
- [ ] Voiceover in English; Indonesian example texts stay on screen untranslated (narrator explains them)
- [ ] Export 1080p, < 3 minutes, upload to YouTube (public or unlisted) and paste the link into the Devpost draft
