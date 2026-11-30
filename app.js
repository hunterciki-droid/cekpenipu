/**
 * CekPenipu — app logic (bilingual ID/EN, history, copy, examples).
 * The classifier lives in classifier.js (window.CekPenipu).
 * Examples are embedded here so the app also works when opened as file://
 * (examples.json is the same data, used by the Node test harness).
 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // ------------------------------------------------------------------ i18n
  var STRINGS = {
    id: {
      tagline: 'Cek pesan penipuan sebelum kamu tertipu.',
      heroTitle: 'Dapat pesan mencurigakan?',
      heroSub: 'Tempel pesan WhatsApp, SMS, atau Telegram di bawah. CekPenipu menganalisisnya langsung di browser kamu — tanpa akun, tanpa server, tanpa API key — dan menunjukkan kenapa pesan itu berbahaya.',
      statPatterns: 'pola penipuan ID & EN',
      statPrivate: 'privasi — teks tidak dikirim ke mana pun',
      statSignup: 'pendaftaran / biaya',
      inputLabel: 'Tempel pesan yang mencurigakan di sini',
      inputPlaceholder: 'Contoh: Selamat! Anda memenangkan hadiah iPhone...',
      chars: ' karakter',
      clearInput: 'Bersihkan',
      checkBtn: '🔍 Cek Pesan',
      examplesTitle: 'Tidak punya pesan? Coba salah satu contoh ini:',
      resultKicker: 'Hasil Pemeriksaan',
      scoreLabel: 'Skor Risiko',
      zoneSafe: 'Aman', zoneSuspicious: 'Mencurigakan', zoneScam: 'Penipuan',
      highlightTitle: 'Pesan kamu — bagian yang memicu peringatan:',
      highlightLegend: 'Kata/frasa yang disorot = pola penipuan yang terdeteksi',
      flagsTitle: 'Tanda bahaya yang ditemukan',
      noFlags: 'Tidak ada pola penipuan yang terdeteksi pada pesan ini.',
      copyBtn: '📋 Salin Hasil',
      clearResult: 'Tutup Hasil',
      copied: 'Hasil disalin ke clipboard ✓',
      howTitle: 'Cara kerjanya',
      how1t: 'Tempel pesan.', how1d: 'Pesan tidak pernah keluar dari browser kamu.',
      how2t: '40+ pola dicek.', how2d: 'Link pendek, file .APK, permintaan OTP, ancaman akun diblokir, "mama minta pulsa", biaya admin, janji hadiah, dan banyak lagi — dalam Bahasa Indonesia dan Inggris.',
      how3t: 'Skor & penjelasan.', how3d: 'Setiap pola punya bobot dan alasan yang bisa kamu baca — bukan kotak hitam.',
      howNote: 'Skor ≥ 70 = Penipuan · 40–69 = Mencurigakan · < 40 = Aman. Detektor ini membantu, bukan pengganti kewaspadaan: kalau ragu, jangan klik link, jangan kirim uang, dan verifikasi lewat kanal resmi.',
      historyTitle: 'Riwayat Pengecekan',
      clearHistory: 'Hapus Semua',
      historyEmpty: 'Belum ada pengecekan. Riwayat tersimpan di perangkat ini saja.',
      footerLine: 'dibuat untuk SLAY HACKS 2026. Deteksi 100% client-side; tidak ada data yang dikirim ke server.',
      footerWarn: 'Alat bantu edukasi. Selalu verifikasi pesan penting lewat kanal resmi pengirim (aplikasi bank, situs resmi, nomor yang sudah kamu kenal).',
      emptyInput: 'Tempel dulu pesannya, lalu tekan "Cek Pesan".',
      weightLabel: 'bobot',
      matchedLabel: 'Terdeteksi pada:',
      verdict: { safe: '✅ Aman', suspicious: '⚠️ Mencurigakan', scam: '🚨 Penipuan' },
      verdictDesc: {
        safe: 'Tidak ditemukan pola penipuan pada pesan ini. Tetap waspada pada pesan dari pengirim tak dikenal.',
        suspicious: 'Pesan ini mengandung beberapa tanda yang lazim pada penipuan. Jangan klik link atau kirim uang sebelum memverifikasi pengirimnya lewat kanal resmi.',
        scam: 'Pesan ini sangat cocok dengan pola penipuan yang dikenal. Jangan klik link apa pun, jangan kirim uang atau OTP, dan blokir / laporkan pengirimnya.'
      },
      adviceTitle: { safe: 'Yang bisa kamu lakukan', suspicious: 'Yang sebaiknya kamu lakukan', scam: 'Lakukan ini sekarang' },
      advice: {
        safe: 'Pesan terlihat wajar. Kalau pengirimnya tidak kamu kenal, tetap jangan bagikan data pribadi atau OTP.',
        suspicious: 'Jangan klik link dan jangan balas dengan data pribadi. Hubungi perusahaan/pengirim lewat nomor atau situs resmi (bukan nomor di pesan ini) untuk memastikan.',
        scam: 'Jangan klik link, jangan instal file apa pun, jangan kirim uang atau kode OTP. Blokir nomornya, laporkan sebagai spam, dan kalau kamu sudah sempat klik/kirim sesuatu, segera hubungi bank kamu.'
      },
      flagsFound: function (n) { return n + ' tanda'; },
      copyText: function (v, s) { return 'CekPenipu — Hasil: ' + v + ' (skor risiko ' + s + '/100)'; },
      historyMeta: function (v, s, d) { return v + ' · skor ' + s + ' · ' + d; },
      confirmClearHistory: 'Hapus semua riwayat pengecekan?'
    },
    en: {
      tagline: 'Check scam messages before you get fooled.',
      heroTitle: 'Got a suspicious message?',
      heroSub: 'Paste a WhatsApp, SMS, or Telegram message below. CekPenipu analyzes it right in your browser — no account, no server, no API key — and shows you why it is dangerous.',
      statPatterns: 'scam patterns, ID & EN',
      statPrivate: 'privacy — your text never leaves your device',
      statSignup: 'sign-up / fees',
      inputLabel: 'Paste the suspicious message here',
      inputPlaceholder: 'Example: Congratulations! You have won an iPhone...',
      chars: ' characters',
      clearInput: 'Clear',
      checkBtn: '🔍 Check Message',
      examplesTitle: 'No message handy? Try one of these examples:',
      resultKicker: 'Check Result',
      scoreLabel: 'Risk Score',
      zoneSafe: 'Safe', zoneSuspicious: 'Suspicious', zoneScam: 'Scam',
      highlightTitle: 'Your message — the parts that triggered warnings:',
      highlightLegend: 'Highlighted words/phrases = detected scam patterns',
      flagsTitle: 'Red flags found',
      noFlags: 'No scam pattern was detected in this message.',
      copyBtn: '📋 Copy Result',
      clearResult: 'Close Result',
      copied: 'Result copied to clipboard ✓',
      howTitle: 'How it works',
      how1t: 'Paste a message.', how1d: 'The message never leaves your browser.',
      how2t: '40+ patterns checked.', how2d: 'Short links, .APK files, OTP requests, "account blocked" threats, "mum asks for credit", admin fees, prize promises, and more — in Indonesian and English.',
      how3t: 'Score & explanation.', how3d: 'Every pattern has a weight and a reason you can read — no black box.',
      howNote: 'Score ≥ 70 = Scam · 40–69 = Suspicious · < 40 = Safe. This detector helps, it does not replace caution: when in doubt, do not click links, do not send money, and verify through official channels.',
      historyTitle: 'Check History',
      clearHistory: 'Clear All',
      historyEmpty: 'No checks yet. History is stored on this device only.',
      footerLine: 'built for SLAY HACKS 2026. Detection is 100% client-side; no data is sent to any server.',
      footerWarn: 'An educational aid. Always verify important messages through the sender\'s official channel (bank app, official website, a number you already know).',
      emptyInput: 'Paste the message first, then press "Check Message".',
      weightLabel: 'weight',
      matchedLabel: 'Detected in:',
      verdict: { safe: '✅ Safe', suspicious: '⚠️ Suspicious', scam: '🚨 Scam' },
      verdictDesc: {
        safe: 'No scam pattern was found in this message. Stay alert with messages from unknown senders anyway.',
        suspicious: 'This message contains several markers commonly seen in scams. Do not click links or send money before verifying the sender through an official channel.',
        scam: 'This message closely matches known scam patterns. Do not click any link, do not send money or an OTP, and block / report the sender.'
      },
      adviceTitle: { safe: 'What you can do', suspicious: 'What you should do', scam: 'Do this now' },
      advice: {
        safe: 'The message looks fine. If you do not know the sender, still do not share personal data or OTP codes.',
        suspicious: 'Do not click links and do not reply with personal data. Contact the company/sender via their official number or website (not the number in this message) to confirm.',
        scam: 'Do not click links, do not install any file, do not send money or OTP codes. Block the number, report it as spam, and if you already clicked or sent something, contact your bank immediately.'
      },
      flagsFound: function (n) { return n + (n === 1 ? ' flag' : ' flags'); },
      copyText: function (v, s) { return 'CekPenipu — Result: ' + v + ' (risk score ' + s + '/100)'; },
      historyMeta: function (v, s, d) { return v + ' · score ' + s + ' · ' + d; },
      confirmClearHistory: 'Delete all check history?'
    }
  };

  // ------------------------------------------------------------- examples
  // Same data as examples.json (built-in set). `tag` drives the chip colour.
  var EXAMPLES = [
    { id: 'scam-giveaway-id', tag: 'scam', cat: { id: 'Giveaway palsu', en: 'Fake giveaway' }, text: 'Selamat! Anda memenangkan hadiah iPhone 15 Pro dari giveaway kami! Untuk klaim hadiah Anda, silakan bayar biaya admin Rp50.000 dan klik link berikut: bit.ly/klaim-hadiah-2026' },
    { id: 'scam-mama-pulsa', tag: 'scam', cat: { id: 'Mama minta pulsa', en: '"Mum asks for credit"' }, text: 'Nak, ini mama. HP mama hilang, tolong kirim pulsa 100 ribu ke nomor ini ya, mama lagi darurat banget, segera ya nak.' },
    { id: 'scam-bea-cukai', tag: 'scam', cat: { id: 'Paket bea cukai', en: 'Customs parcel' }, text: 'Paket Anda tertahan di Bea Cukai. Segera bayar biaya Rp150.000 melalui link berikut agar paket dapat dikirim: bit.ly/beacukai-paket' },
    { id: 'scam-undangan-apk', tag: 'scam', cat: { id: 'Undangan .APK', en: 'Wedding .APK' }, text: 'Undangan Pernikahan Digital dari Budi & Sari. Silakan unduh dan instal file Undangan Pernikahan.apk untuk melihat detail acara.' },
    { id: 'scam-lowongan-kerja', tag: 'scam', cat: { id: 'Lowongan palsu', en: 'Fake job' }, text: 'LOWONGAN KERJA! Gaji Rp8.000.000/bulan, kerja dari rumah, tanpa pengalaman. Daftar sekarang, biaya pendaftaran hanya Rp100.000, hubungi WA 081234567890.' },
    { id: 'scam-bank-otp', tag: 'scam', cat: { id: 'Phishing bank / OTP', en: 'Bank phishing / OTP' }, text: 'Yth Nasabah, akun rekening Anda telah DIBLOKIR karena aktivitas mencurigakan. Segera verifikasi dengan memasukkan kode OTP Anda di link: bank-bca-verifikasi.com/login' },
    { id: 'scam-giftcard-en', tag: 'scam', cat: { id: 'Gift card palsu (EN)', en: 'Fake gift card (EN)' }, text: "Congratulations! You've won a $500 Amazon gift card! To claim your prize, pay a small processing fee of $10 at bit.ly/claim-gift-now" },
    { id: 'scam-suspended-en', tag: 'scam', cat: { id: 'Akun ditangguhkan (EN)', en: 'Account suspended (EN)' }, text: 'Your account has been suspended due to suspicious activity. Verify your identity immediately at secure-login-verification.net or your account will be closed.' },
    { id: 'legit-kurir', tag: 'safe', cat: { id: 'Info kurir', en: 'Courier info' }, text: 'Halo Kak, paket pesanan Anda sudah sampai di agen J&T Express Cabang Bandung. Silakan ambil dengan menunjukkan nomor resi JT1234567890. Terima kasih.' },
    { id: 'legit-rapat', tag: 'safe', cat: { id: 'Konfirmasi rapat', en: 'Meeting reminder' }, text: 'Reminder: Rapat tim marketing besok pukul 10.00 di ruang meeting lantai 3. Mohon hadir tepat waktu. Terima kasih.' },
    { id: 'legit-dokter', tag: 'safe', cat: { id: 'Pengingat dokter', en: 'Doctor reminder' }, text: 'Pengingat: Jadwal kontrol dokter gigi Anda besok pukul 09.00 di Klinik Sehat. Mohon datang 15 menit lebih awal. Terima kasih.' },
    { id: 'borderline-lowongan-samar', tag: 'suspicious', cat: { id: 'Lowongan samar', en: 'Vague job offer' }, text: 'Halo, kami dari perusahaan yang sedang membuka lowongan. Gaji menarik, kerja fleksibel. Kalau berminat, silakan hubungi kami via WhatsApp di 081234567890 untuk info lebih lanjut.' }
  ];

  // ------------------------------------------------------------------ state
  var lang = localStorage.getItem('cekpenipu-lang') || 'id';
  var lastResult = null;
  var HISTORY_KEY = 'cekpenipu-history-v1';

  function t(key) { return STRINGS[lang][key]; }
  function verdictLabel(v) { return STRINGS[lang].verdict[v]; }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ------------------------------------------------------------------ i18n
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (STRINGS[lang][key] !== undefined) el.textContent = STRINGS[lang][key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-ph');
      if (STRINGS[lang][key] !== undefined) el.setAttribute('placeholder', STRINGS[lang][key]);
    });
    $('lang-id').classList.toggle('active', lang === 'id');
    $('lang-en').classList.toggle('active', lang === 'en');
    localStorage.setItem('cekpenipu-lang', lang);
    renderExampleChips();
    renderHistory();
    if (lastResult) renderResult(lastResult);
  }

  function setLang(l) { lang = l; applyLang(); }

  // -------------------------------------------------------------- examples
  function renderExampleChips() {
    var wrap = $('example-chips');
    wrap.innerHTML = '';
    EXAMPLES.forEach(function (ex) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip tag-' + ex.tag;
      b.innerHTML = '<span class="chip-tag">' + (ex.tag === 'scam' ? '🚨' : ex.tag === 'suspicious' ? '⚠️' : '✅') + '</span>' + escapeHtml(ex.cat[lang]);
      b.addEventListener('click', function () {
        $('message-input').value = ex.text;
        updateCharCount();
        checkMessage();
        $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      wrap.appendChild(b);
    });
  }

  // ------------------------------------------------------------------ check
  function updateCharCount() {
    $('char-count').textContent = $('message-input').value.length;
  }

  function highlightText(text, matches) {
    if (!matches || !matches.length) return escapeHtml(text);
    var out = '';
    var pos = 0;
    matches.forEach(function (m) {
      if (m.start < pos) return;
      out += escapeHtml(text.slice(pos, m.start));
      out += '<mark title="' + escapeHtml(flagLabel(m.flagId)) + '">' + escapeHtml(text.slice(m.start, m.end)) + '</mark>';
      pos = m.end;
    });
    out += escapeHtml(text.slice(pos));
    return out;
  }

  function flagLabel(flagId) {
    var p = (window.CekPenipu.PATTERNS || []).filter(function (x) { return x.id === flagId; })[0];
    return p ? p.label[lang] : flagId;
  }

  function checkMessage() {
    var text = $('message-input').value;
    if (!text.trim()) {
      $('message-input').focus();
      $('message-input').setAttribute('placeholder', t('emptyInput'));
      return;
    }
    lastResult = window.CekPenipu.classify(text);
    renderResult(lastResult);
    saveToHistory(text, lastResult);
    renderHistory();
    $('result').classList.remove('hidden');
  }

  function renderResult(r) {
    var badge = $('verdict-badge');
    badge.className = 'verdict-badge ' + r.verdict;
    badge.textContent = verdictLabel(r.verdict);
    $('verdict-desc').textContent = STRINGS[lang].verdictDesc[r.verdict];

    $('score-num').textContent = r.score;
    $('gauge-fill').style.width = (100 - r.score) + '%';
    $('gauge-marker').style.left = r.score + '%';

    $('highlighted-text').innerHTML = highlightText(r.text, r.matches);

    var list = $('flags-list');
    list.innerHTML = '';
    $('no-flags').classList.toggle('hidden', r.flags.length > 0);
    $('flags-count').textContent = r.flags.length ? t('flagsFound')(r.flags.length) : '';
    $('flags-count').classList.toggle('hidden', r.flags.length === 0);
    r.flags.forEach(function (f) {
      var li = document.createElement('li');
      li.className = 'flag-item ' + (f.weight >= 16 ? 'sev-high' : f.weight >= 10 ? 'sev-med' : 'sev-low');
      li.innerHTML =
        '<div class="flag-top"><span class="flag-label">' + escapeHtml(f.label[lang]) + '</span>' +
        '<span class="flag-weight">+' + f.weight + ' · ' + t('weightLabel') + '</span></div>' +
        '<p class="flag-why">' + escapeHtml(f.why[lang]) + '</p>' +
        '<p class="flag-match">' + t('matchedLabel') + ' <code>' + escapeHtml(f.matchedText) + '</code></p>';
      list.appendChild(li);
    });

    var advice = $('advice-box');
    advice.className = 'advice-box ' + r.verdict;
    advice.innerHTML = '<strong>' + STRINGS[lang].adviceTitle[r.verdict] + '</strong><p>' + STRINGS[lang].advice[r.verdict] + '</p>';

    $('copy-toast').classList.add('hidden');
  }

  // ------------------------------------------------------------------ copy
  function copyResult() {
    if (!lastResult) return;
    var v = verdictLabel(lastResult.verdict).replace(/^[^\w]+/, '').trim();
    var lines = [t('copyText')(v, lastResult.score), ''];
    lines.push(lastResult.text);
    lines.push('');
    lastResult.flags.forEach(function (f) {
      lines.push('• ' + f.label[lang] + ' (+' + f.weight + '): ' + f.why[lang]);
    });
    var text = lines.join('\n');
    function done() {
      $('copy-toast').classList.remove('hidden');
      setTimeout(function () { $('copy-toast').classList.add('hidden'); }, 2500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  // --------------------------------------------------------------- history
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch (e) { return []; }
  }
  function saveHistory(h) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (e) { /* storage full/blocked */ }
  }
  function saveToHistory(text, r) {
    var h = loadHistory();
    h.unshift({ text: text, score: r.score, verdict: r.verdict, ts: Date.now() });
    saveHistory(h.slice(0, 20));
  }

  function renderHistory() {
    var h = loadHistory();
    var list = $('history-list');
    list.innerHTML = '';
    $('history-empty').classList.toggle('hidden', h.length > 0);
    h.forEach(function (item, idx) {
      var li = document.createElement('li');
      li.className = 'history-item';
      var d = new Date(item.ts);
      var dateStr = d.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short' }) +
        ' ' + d.toLocaleTimeString(lang === 'id' ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
      li.innerHTML =
        '<span class="history-dot ' + item.verdict + '"></span>' +
        '<div class="history-text"><p>' + escapeHtml(item.text) + '</p>' +
        '<span class="history-meta">' + t('historyMeta')(verdictLabel(item.verdict), item.score, dateStr) + '</span></div>' +
        '<button class="history-del" type="button" aria-label="Delete">✕</button>';
      li.addEventListener('click', function (e) {
        if (e.target.classList.contains('history-del')) return;
        $('message-input').value = item.text;
        updateCharCount();
        checkMessage();
        $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      li.querySelector('.history-del').addEventListener('click', function (e) {
        e.stopPropagation();
        var hh = loadHistory();
        hh.splice(idx, 1);
        saveHistory(hh);
        renderHistory();
      });
      list.appendChild(li);
    });
  }

  // ------------------------------------------------------------------ wire
  $('btn-check').addEventListener('click', checkMessage);
  $('message-input').addEventListener('input', updateCharCount);
  $('message-input').addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') checkMessage();
  });
  $('btn-clear-input').addEventListener('click', function () {
    $('message-input').value = '';
    updateCharCount();
    $('message-input').focus();
  });
  $('btn-clear-result').addEventListener('click', function () {
    $('result').classList.add('hidden');
    lastResult = null;
  });
  $('btn-copy').addEventListener('click', copyResult);
  $('btn-clear-history').addEventListener('click', function () {
    if (!loadHistory().length) return;
    if (window.confirm(t('confirmClearHistory'))) { saveHistory([]); renderHistory(); }
  });
  $('lang-id').addEventListener('click', function () { setLang('id'); });
  $('lang-en').addEventListener('click', function () { setLang('en'); });

  applyLang();
  updateCharCount();
})();
