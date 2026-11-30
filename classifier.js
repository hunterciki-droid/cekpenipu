/**
 * CekPenipu — client-side scam-message classifier (rule-based + pattern scoring).
 * Works in the browser (window.CekPenipu) and in Node (module.exports).
 * No network, no API key. Every flag is explainable: weight + reason.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.CekPenipu = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------- patterns
  // Each pattern: id, weight, regex, label + why in ID and EN.
  // Weights tuned so every built-in example lands in its expected verdict band:
  //   score >= 70 Penipuan | 40-69 Mencurigakan | < 40 Aman
  var PATTERNS = [
    {
      id: 'short_link', weight: 18, re: /(bit\.ly|tinyurl\.com|t\.co|s\.id|cutt\.ly|gg\.gg|shorturl\.at|is\.gd|rb\.gy|tiny\.cc|adf\.ly|shorte\.st)\b/i,
      label: { id: 'Link pendek (URL shortener)', en: 'Shortened link (URL shortener)' },
      why: {
        id: 'Link pendek menyembunyikan alamat asli — penipu memakainya agar korban tidak bisa melihat situs tujuan sebelum diklik.',
        en: 'Short links hide the real destination — scammers use them so victims cannot see where the link goes before clicking.'
      }
    },
    {
      id: 'apk_file', weight: 30, re: /\.apk\b/i,
      label: { id: 'File .APK', en: '.APK file' },
      why: {
        id: 'File .APK adalah aplikasi Android yang dipasang di luar Play Store. Modus klasik: undangan pernikahan / paket / surat tilang palsu berisi malware pencuri SMS & m-banking.',
        en: 'An .APK is an Android app installed outside the Play Store. Classic scam: fake wedding invitations / parcels / traffic tickets carrying malware that steals SMS and mobile-banking data.'
      }
    },
    {
      id: 'otp_code', weight: 20, re: /\b(otp|kode verifikasi|verification code|kode otp)\b/i,
      label: { id: 'Meminta kode OTP / verifikasi', en: 'Asks for OTP / verification code' },
      why: {
        id: 'Kode OTP adalah kunci akun & rekening Anda. Bank, marketplace, dan WhatsApp TIDAK PERNAH meminta OTP lewat chat. Siapa pun yang memintanya hampir pasti penipu.',
        en: 'An OTP is the key to your account and bank. Banks, marketplaces and WhatsApp NEVER ask for an OTP over chat. Anyone asking for it is almost certainly a scammer.'
      }
    },
    {
      id: 'blocked_account', weight: 16, re: /(akun|rekening|account).{0,30}(diblokir|terblokir|ditangguhkan|suspended|blocked|dinonaktifkan)/i,
      label: { id: 'Akun diklaim diblokir / ditangguhkan', en: 'Account claimed blocked / suspended' },
      why: {
        id: 'Ancaman "akun diblokir" dipakai untuk memancing panik agar korban buru-buru klik link dan memasukkan data login / OTP.',
        en: '"Account blocked" threats are used to create panic so the victim rushes to click a link and enter login details or an OTP.'
      }
    },
    {
      id: 'suspended_due', weight: 10, re: /(suspended due to|ditangguhkan karena|diblokir karena)/i,
      label: { id: 'Penangguhan dengan alasan dibuat-buat', en: 'Suspension with a made-up reason' },
      why: {
        id: 'Frasa "ditangguhkan karena aktivitas mencurigakan" adalah template phishing yang sangat umum.',
        en: '"Suspended due to suspicious activity" is an extremely common phishing template phrase.'
      }
    },
    {
      id: 'congrats_win', weight: 10, re: /(selamat!?\s+anda (mendapatkan|memenangkan|terpilih)|congratulations!?\s+you)/i,
      label: { id: 'Klaim "Selamat, Anda menang"', en: '"Congratulations, you won" claim' },
      why: {
        id: 'Hadiah yang datang tiba-tiba padahal Anda tidak pernah ikut undian adalah ciri giveaway palsu.',
        en: 'A prize that arrives out of nowhere when you never entered any draw is the hallmark of a fake giveaway.'
      }
    },
    {
      id: 'prize_win', weight: 12, re: /(memenangkan|anda menang|you('ve| have) won|you won|hadiah|prize|gift card|kartu hadiah)/i,
      label: { id: 'Menyebut hadiah / menang', en: 'Mentions a prize / winning' },
      why: {
        id: 'Janji hadiah besar dipakai sebagai umpan; korban lalu diminta membayar "biaya" atau mengklik link untuk "mengklaim".',
        en: 'A big prize is used as bait; the victim is then asked to pay a "fee" or click a link to "claim" it.'
      }
    },
    {
      id: 'giftcard_combo', weight: 12, re: /(gift card|kartu hadiah)[\s\S]{0,150}(won|menang|claim|klaim|prize|hadiah)/i,
      label: { id: 'Hadiah gift card + klaim', en: 'Gift-card prize + claim' },
      why: {
        id: 'Kombinasi gift card + perintah klaim adalah pola giveaway palsu berbahasa Inggris yang sangat umum.',
        en: 'The gift-card + claim combination is a very common English fake-giveaway pattern.'
      }
    },
    {
      id: 'claim_prize', weight: 10, re: /(klaim (hadiah|hadiahmu|prize|hadiah anda)|claim (your )?(prize|reward|gift)|ambil hadiah)/i,
      label: { id: 'Perintah klaim hadiah', en: 'Instruction to claim a prize' },
      why: {
        id: 'Perintah "klaim hadiah" hampir selalu mengarah ke link bayar / formulir pencuri data.',
        en: '"Claim your prize" almost always leads to a payment link or a data-stealing form.'
      }
    },
    {
      id: 'admin_fee', weight: 16, re: /(biaya admin|biaya pendaftaran|processing fee|admin fee|biaya verifikasi|biaya klaim)/i,
      label: { id: 'Meminta biaya (admin / pendaftaran)', en: 'Asks for a fee (admin / registration)' },
      why: {
        id: 'Hadiah, lowongan, atau pinjaman asli TIDAK pernah meminta biaya di muka. Biaya admin / pendaftaran adalah cara penipu memungut uang korban.',
        en: 'Real prizes, jobs and loans NEVER ask for an upfront fee. Admin / registration fees are how scammers collect money from victims.'
      }
    },
    {
      id: 'fee_amount', weight: 10, re: /(biaya (rp|rp\.?|usd|\$)? ?[\d.,]+)/i,
      label: { id: 'Biaya dengan nominal', en: 'Fee with a specific amount' },
      why: {
        id: 'Penipu menyebut nominal biaya yang "kecil" agar korban merasa rugi kalau tidak membayar.',
        en: 'Scammers name a "small" fee amount so the victim feels it would be a waste not to pay.'
      }
    },
    {
      id: 'urgency', weight: 8, re: /(segera|sekarang juga|immediately|right now|hari ini juga|secepatnya|urgent|segera hubungi|batas waktu|deadline)/i,
      label: { id: 'Bahasa mendesak / urgensi', en: 'Urgent / pressuring language' },
      why: {
        id: 'Kata-kata mendesak dipakai supaya korban tidak sempat berpikir dan memeriksa kebenaran pesan.',
        en: 'Urgent wording is used so the victim has no time to think or verify the message.'
      }
    },
    {
      id: 'time_pressure', weight: 8, re: /(dalam|within|sisa|tersisa|remaining).{0,10}\d+\s?(jam|menit|hours?|minutes?)|\d+\s?jam lagi/i,
      label: { id: 'Batas waktu hitungan jam', en: 'Countdown in hours' },
      why: {
        id: 'Hitung mundur ("dalam 24 jam") adalah taktik tekanan klasik agar korban bertindak tanpa verifikasi.',
        en: 'A countdown ("within 24 hours") is a classic pressure tactic to make victims act without verifying.'
      }
    },
    {
      id: 'verify_urgent', weight: 8, re: /(verifikasi|verify).{0,30}(segera|sekarang|immediately|right now)/i,
      label: { id: 'Verifikasi mendesak', en: 'Urgent verification demand' },
      why: {
        id: 'Perintah verifikasi yang diburu waktu hampir selalu mengarah ke situs login palsu.',
        en: 'A rushed verification demand almost always leads to a fake login site.'
      }
    },
    {
      id: 'pulsa_request', weight: 20, re: /(minta pulsa|kirimin pulsa|kirim pulsa|isi pulsa|isi(in)? pulsa)/i,
      label: { id: 'Minta / kirim pulsa', en: 'Asks for phone credit (pulsa)' },
      why: {
        id: 'Modus "mama minta pulsa": penipu menyamar sebagai keluarga lalu meminta pulsa. Keluarga asli bisa dihubungi lewat nomor yang sudah dikenal.',
        en: 'The "mum asks for credit" scam: a scammer poses as family and asks for phone credit. Real family can be reached on a number you already know.'
      }
    },
    {
      id: 'family_impersonation', weight: 12, re: /(ini (mama|papa|ibu|ayah|bunda)|aku (mama|papa)mu|nak,? ini)/i,
      label: { id: 'Mengaku sebagai keluarga', en: 'Claims to be a family member' },
      why: {
        id: 'Pesan dari nomor tak dikenal yang mengaku keluarga adalah penyamaran — verifikasi dulu lewat nomor lama / telepon langsung.',
        en: 'A message from an unknown number claiming to be family is impersonation — verify first via the old number or a direct call.'
      }
    },
    {
      id: 'begging', weight: 10, re: /(tolong (kirim|transfer|bantu)|please (send|transfer))/i,
      label: { id: 'Permintaan tolong kirim uang/pulsa', en: 'Plea to send money / credit' },
      why: {
        id: 'Permintaan "tolong kirim" dari nomor asing yang mengaku darurat adalah pola penipuan keluarga palsu.',
        en: 'A "please send" plea from a strange number claiming an emergency matches the fake-family scam pattern.'
      }
    },
    {
      id: 'send_to_number', weight: 6, re: /(kirim|transfer).{0,25}(ke )?nomor ini/i,
      label: { id: 'Disuruh kirim ke nomor ini', en: 'Told to send to this number' },
      why: {
        id: 'Instruksi mengirim ke nomor yang tidak dikenal adalah cara penipu mengarahkan uang korban.',
        en: 'Instructions to send to an unknown number are how scammers direct the victim\'s money.'
      }
    },
    {
      id: 'lost_phone', weight: 10, re: /(hp (mama|papa|ibu|ayah|bunda)? ?(hilang|rusak|dicuri)|phone (lost|stolen|broken))/i,
      label: { id: 'Alasan HP hilang / rusak', en: '"Lost / broken phone" excuse' },
      why: {
        id: '"HP hilang" dipakai sebagai alasan kenapa penipu memakai nomor baru — padahal itu nomor penipu.',
        en: '"Lost phone" is used to explain why the scammer is on a new number — because it is the scammer\'s number.'
      }
    },
    {
      id: 'emergency', weight: 10, re: /(darurat|emergency|kecelakaan)/i,
      label: { id: 'Klaim darurat / kecelakaan', en: 'Emergency / accident claim' },
      why: {
        id: 'Kata "darurat" dipakai untuk memicu emosi dan menekan korban agar langsung mengirim uang tanpa memeriksa.',
        en: '"Emergency" is used to trigger emotion and push the victim to send money without checking.'
      }
    },
    {
      id: 'customs_held', weight: 16, re: /(bea cukai|customs|paket (anda )?tertahan|package (held|stuck) at customs)/i,
      label: { id: 'Paket tertahan bea cukai', en: 'Parcel held at customs' },
      why: {
        id: 'Modus paket tertahan: korban diminta bayar "denda / pajak" lewat link. Bea cukai asli tidak menagih lewat chat atau link pendek.',
        en: 'The held-parcel scam: victims are asked to pay a "fine / tax" via a link. Real customs never collects payment over chat or short links.'
      }
    },
    {
      id: 'held_package', weight: 12, re: /(paket (anda )?tertahan|package (is )?held)/i,
      label: { id: 'Paket diklaim tertahan', en: 'Parcel claimed held' },
      why: {
        id: 'Klaim paket tertahan tanpa nomor resi resmi dan tanpa kanal resmi kurir adalah ciri penipuan paket.',
        en: 'A held-parcel claim with no official tracking number and no official courier channel is a parcel-scam marker.'
      }
    },
    {
      id: 'pay_now', weight: 10, re: /\b(bayar|pay)\b/i,
      label: { id: 'Perintah bayar', en: 'Payment instruction' },
      why: {
        id: 'Perintah bayar di dalam pesan tak dikenal — apalagi disertai link — patut dicurigai; cek lewat aplikasi / situs resmi.',
        en: 'A payment instruction inside an unknown message — especially with a link — is suspicious; check via the official app or site.'
      }
    },
    {
      id: 'generic_link', weight: 6, re: /(https?:\/\/|www\.)[^\s]+/i,
      label: { id: 'Mengandung link', en: 'Contains a link' },
      why: {
        id: 'Pesan tak dikenal yang menyertakan link berisiko mengarah ke situs phishing / unduhan berbahaya.',
        en: 'An unknown message containing a link may lead to a phishing site or a malicious download.'
      }
    },
    {
      id: 'bare_domain', weight: 6, re: /\b[a-z0-9][a-z0-9-]*\.(com|net|id|xyz|top|online|site|ly|fun|click|live)\b/i,
      label: { id: 'Mengandung alamat situs', en: 'Contains a website address' },
      why: {
        id: 'Alamat situs di pesan tak dikenal perlu diperiksa: apakah domainnya resmi atau mirip-mirip (typosquat).',
        en: 'A website address in an unknown message should be checked: is the domain official or a look-alike (typosquat)?'
      }
    },
    {
      id: 'suspicious_tld', weight: 8, re: /\.(xyz|top|club|online|site|fun|buzz|click|link|live)\b/i,
      label: { id: 'Domain dengan TLD mencurigakan', en: 'Domain with a suspicious TLD' },
      why: {
        id: 'Domain .xyz / .top / .online dan sejenisnya sangat murah dan sering dipakai situs phishing sekali pakai.',
        en: '.xyz / .top / .online and similar domains are very cheap and frequently used for throwaway phishing sites.'
      }
    },
    {
      id: 'bank_impersonation', weight: 12, re: /(bca|bri|mandiri|bni|bank)[^\s]{0,40}(verifikasi|verify|login|secure)/i,
      label: { id: 'Nama bank + verifikasi/login', en: 'Bank name + verification/login' },
      why: {
        id: 'Nama bank digabung kata verifikasi/login di sebuah link adalah ciri situs login palsu (phishing bank).',
        en: 'A bank name combined with verification/login words in a link is the mark of a fake bank login (phishing) site.'
      }
    },
    {
      id: 'install_apk', weight: 10, re: /(unduh (dan )?instal|download and install|instal aplikasi|install (the )?app)/i,
      label: { id: 'Perintah unduh & instal aplikasi', en: 'Instruction to download & install an app' },
      why: {
        id: 'Aplikasi asli diunduh dari Play Store / App Store, bukan dari file yang dikirim lewat chat.',
        en: 'Real apps come from the Play Store / App Store, not from files sent over chat.'
      }
    },
    {
      id: 'download_apk', weight: 12, re: /(unduh|download).{0,50}(\.apk|file apk|aplikasi)/i,
      label: { id: 'Unduh file APK / aplikasi', en: 'Download an APK / app file' },
      why: {
        id: 'Mengunduh aplikasi dari chat adalah jalur utama malware Android pencuri SMS dan m-banking.',
        en: 'Downloading an app from chat is the main delivery route for Android malware that steals SMS and mobile banking.'
      }
    },
    {
      id: 'wedding_apk_combo', weight: 20, re: /undangan[\s\S]{0,200}\.apk/i,
      label: { id: 'Undangan + file .APK', en: 'Invitation + .APK file' },
      why: {
        id: 'Kombinasi "undangan" + file .APK adalah modus malware paling terkenal di Indonesia — undangan pernikahan palsu.',
        en: 'The "invitation" + .APK combination is Indonesia\'s most notorious malware trick — the fake wedding invitation.'
      }
    },
    {
      id: 'job_posting', weight: 6, re: /(lowongan kerja|job opening|we are hiring|walk.in interview)/i,
      label: { id: 'Tawaran lowongan kerja', en: 'Job offer' },
      why: {
        id: 'Tawaran kerja lewat pesan massal dari nomor tak dikenal — apalagi disertai biaya — adalah pola lowongan palsu.',
        en: 'A job offer blasted from an unknown number — especially with a fee — matches the fake-job pattern.'
      }
    },
    {
      id: 'job_fee_combo', weight: 12, re: /(lowongan|job opening|vacancy)[\s\S]{0,300}(biaya pendaftaran|registration fee|biaya admin)/i,
      label: { id: 'Lowongan + biaya pendaftaran', en: 'Job + registration fee' },
      why: {
        id: 'Lowongan asli TIDAK PERNAH memungut biaya pendaftaran. Kombinasi lowongan + biaya adalah ciri penipuan kerja.',
        en: 'Real jobs NEVER charge a registration fee. A job offer combined with a fee is a fake-job marker.'
      }
    },
    {
      id: 'high_salary', weight: 12, re: /(gaji|salary).{0,25}(juta|jt|rp ?[\d.,]{4,}|ribu|\$[\d,]+|besar|menarik|tinggi|fantastis)/i,
      label: { id: 'Janji gaji besar / menarik', en: 'Big / attractive salary promise' },
      why: {
        id: 'Gaji besar untuk pekerjaan yang tidak jelas deskripsinya adalah umpan lowongan palsu.',
        en: 'A big salary for a job with no clear description is fake-job bait.'
      }
    },
    {
      id: 'no_experience', weight: 8, re: /(tanpa pengalaman|no experience (needed|required)|kerja dari rumah|work from home)/i,
      label: { id: '"Tanpa pengalaman" / kerja dari rumah', en: '"No experience" / work from home' },
      why: {
        id: '"Tanpa pengalaman, kerja dari rumah, gaji besar" adalah paket umpan lowongan palsu yang paling sering dipakai.',
        en: '"No experience, work from home, big salary" is the most common fake-job bait package.'
      }
    },
    {
      id: 'register_now', weight: 8, re: /(daftar sekarang|register now|sign up now|hubungi (kami )?via whatsapp|contact (us )?via whatsapp)/i,
      label: { id: 'Ajakan daftar / hubungi via WhatsApp', en: 'Call to register / contact via WhatsApp' },
      why: {
        id: 'Ajakan mendaftar atau pindah ke WhatsApp pribadi mengarahkan korban keluar dari kanal resmi yang bisa dilacak.',
        en: 'A push to register or move to a personal WhatsApp takes the victim off traceable official channels.'
      }
    },
    {
      id: 'contact_wa', weight: 8, re: /(hubungi|contact).{0,20}(whatsapp|wa\b|081\d|\+62)/i,
      label: { id: 'Disuruh hubungi via WhatsApp / nomor', en: 'Told to contact via WhatsApp / number' },
      why: {
        id: 'Penipu mengarahkan korban ke nomor WhatsApp pribadi — di luar kanal resmi perusahaan.',
        en: 'Scammers steer victims to a personal WhatsApp number — outside the company\'s official channels.'
      }
    },
    {
      id: 'phone_number', weight: 6, re: /(08\d{8,11}|\+62\s?8\d{7,10}|wa\.me\/\d+)/i,
      label: { id: 'Berisi nomor HP / WhatsApp', en: 'Contains a phone / WhatsApp number' },
      why: {
        id: 'Nomor HP di pesan massal tak dikenal adalah jalur kontak penipu — bukan kanal resmi perusahaan.',
        en: 'A phone number in an unsolicited mass message is a scammer contact channel — not an official company channel.'
      }
    },
    {
      id: 'verify_link', weight: 10, re: /(verifikasi (akun|identitas|sekarang)|verify (your )?(identity|account|now)|klik (link|tautan)|click (the )?(link|here))/i,
      label: { id: 'Perintah verifikasi / klik link', en: 'Verification / click-link instruction' },
      why: {
        id: 'Perintah verifikasi lewat link di pesan tak dikenal hampir selalu mengarah ke halaman login palsu.',
        en: 'A verification instruction via a link in an unknown message almost always leads to a fake login page.'
      }
    },
    {
      id: 'account_threat', weight: 14, re: /(akun).{0,25}(akan )?(dihapus|ditutup|diblokir)|account will be (closed|deleted|suspended)|akun .* ditutup/i,
      label: { id: 'Ancaman akun dihapus / ditutup', en: 'Threat that account will be deleted / closed' },
      why: {
        id: 'Ancaman penghapusan akun dipakai untuk menakuti korban agar segera mengikuti perintah penipu.',
        en: 'Account-deletion threats are used to scare victims into following the scammer\'s instructions immediately.'
      }
    },
    {
      id: 'suspicious_activity', weight: 6, re: /(aktivitas mencurigakan|suspicious activity|aktivitas tidak biasa|unusual activity)/i,
      label: { id: 'Klaim "aktivitas mencurigakan"', en: '"Suspicious activity" claim' },
      why: {
        id: 'Frasa "aktivitas mencurigakan" adalah pembuka standar pesan phishing bank / akun.',
        en: '"Suspicious activity" is a standard opening line in bank / account phishing messages.'
      }
    },
    {
      id: 'wa_verify', weight: 14, re: /(whatsapp|wa).{0,30}(dihapus|ditutup|verifikasi|verify|diblokir)/i,
      label: { id: 'WhatsApp diklaim bermasalah', en: 'WhatsApp claimed to have a problem' },
      why: {
        id: 'WhatsApp tidak pernah mengumumkan penghapusan akun lewat pesan chat. Ini modus verifikasi palsu.',
        en: 'WhatsApp never announces account deletion via a chat message. This is a fake-verification scam.'
      }
    },
    {
      id: 'account_impersonation', weight: 6, re: /(akun (whatsapp|wa|telegram|instagram|facebook))/i,
      label: { id: 'Mengatasnamakan layanan (WhatsApp dsb.)', en: 'Impersonating a service (WhatsApp etc.)' },
      why: {
        id: 'Pesan yang mengatasnamakan WhatsApp / Telegram / bank dari nomor tak dikenal patut dicurigai.',
        en: 'A message claiming to be from WhatsApp / Telegram / a bank sent from an unknown number is suspicious.'
      }
    },
    {
      id: 'click_action', weight: 6, re: /\b(klik|click)\b/i,
      label: { id: 'Perintah klik', en: 'Click instruction' },
      why: {
        id: 'Perintah "klik" di pesan tak dikenal adalah langkah pertama menuju situs berbahaya.',
        en: 'A "click" instruction in an unknown message is the first step toward a malicious site.'
      }
    },
    {
      id: 'loan_fast', weight: 18, re: /(pinjaman (online|cepat|tanpa)|instant loan|pinjaman dana|online loan)/i,
      label: { id: 'Tawaran pinjaman online', en: 'Online loan offer' },
      why: {
        id: 'Pinjaman yang ditawarkan lewat pesan massal — tanpa izin OJK yang jelas — rawan penipuan dan pinjol ilegal.',
        en: 'Loans offered via mass messages — with no clear regulator licence — are often scams or illegal lenders.'
      }
    },
    {
      id: 'no_collateral', weight: 14, re: /(tanpa (jaminan|agunan|survey|bi checking)|no collateral)/i,
      label: { id: '"Tanpa jaminan"', en: '"No collateral"' },
      why: {
        id: '"Tanpa jaminan, langsung cair" adalah umpan pinjol ilegal — korban lalu diminta biaya admin lalu dananya tidak pernah cair.',
        en: '"No collateral, instant cash" is illegal-lender bait — victims pay an admin fee and the money never arrives.'
      }
    },
    {
      id: 'instant_disburse', weight: 14, re: /(cepat cair|dana (langsung )?cair|cair dalam|langsung cair)/i,
      label: { id: 'Janji dana cepat cair', en: 'Instant-cash promise' },
      why: {
        id: 'Janji pencairan instan tanpa proses verifikasi adalah ciri pinjaman palsu.',
        en: 'A promise of instant disbursement with no verification process is a fake-loan marker.'
      }
    },
    {
      id: 'easy_pay', weight: 8, re: /(cukup (bayar|transfer)|hanya (bayar|transfer))/i,
      label: { id: '"Cukup bayar ..." (biaya kecil)', en: '"Just pay ..." (small fee)' },
      why: {
        id: 'Frasa "cukup bayar" meremehkan biaya agar korban membayar tanpa pikir panjang.',
        en: '"Just pay" downplays the fee so the victim pays without thinking.'
      }
    },
    {
      id: 'guaranteed_profit', weight: 12, re: /(profit .{0,20}%|dijamin (untung|aman|profit)|guaranteed (profit|return)|keuntungan .{0,15}%)/i,
      label: { id: 'Janji profit / dijamin untung', en: 'Guaranteed-profit promise' },
      why: {
        id: 'Investasi yang "dijamin untung" tidak ada. Janji profit pasti adalah ciri investasi bodong.',
        en: 'There is no such thing as guaranteed-profit investing. A promised certain return is a Ponzi / fake-investment marker.'
      }
    },
    {
      id: 'return_rate', weight: 10, re: /(return|profit|keuntungan).{0,20}% per (minggu|bulan|hari|week|month|day)/i,
      label: { id: 'Imbal hasil % per periode', en: 'Percentage return per period' },
      why: {
        id: 'Imbal hasil persen per minggu/bulan yang jauh di atas deposito adalah janji investasi bodong.',
        en: 'A weekly/monthly percentage return far above bank rates is a fake-investment promise.'
      }
    },
    {
      id: 'crypto_invest', weight: 12, re: /(investasi (crypto|kripto|bitcoin)|crypto investment|invest (in )?crypto)/i,
      label: { id: 'Tawaran investasi crypto', en: 'Crypto investment offer' },
      why: {
        id: 'Tawaran investasi crypto dari orang tak dikenal — apalagi disertai janji profit — adalah pola penipuan investasi.',
        en: 'A crypto investment offer from a stranger — especially with a profit promise — matches the investment-scam pattern.'
      }
    },
    {
      id: 'vague_job', weight: 10, re: /(gaji menarik|kerja fleksibel|flexible work|attractive salary|gaji menggiurkan)/i,
      label: { id: 'Tawaran kerja samar (gaji menarik, tanpa detail)', en: 'Vague job offer (attractive salary, no details)' },
      why: {
        id: 'Tawaran kerja tanpa nama perusahaan, tanpa deskripsi pekerjaan, dan tanpa alamat kantor jelas adalah tanda lowongan tidak resmi.',
        en: 'A job offer with no company name, no job description and no office address is a sign of an unofficial listing.'
      }
    }
  ];

  // ---------------------------------------------------------------- classify
  function verdictFor(score) {
    if (score >= 70) return 'scam';
    if (score >= 40) return 'suspicious';
    return 'safe';
  }

  function classify(text) {
    var input = (text || '').trim();
    if (!input) {
      return { score: 0, verdict: 'safe', flags: [], matches: [], text: '' };
    }
    var flags = [];
    var spans = [];
    var score = 0;
    PATTERNS.forEach(function (p) {
      var m = input.match(p.re);
      if (m) {
        score += p.weight;
        flags.push({
          id: p.id,
          weight: p.weight,
          label: p.label,
          why: p.why,
          matchedText: m[0]
        });
        // collect highlight spans (all occurrences, global search)
        var gre = new RegExp(p.re.source, p.re.flags.indexOf('g') === -1 ? p.re.flags + 'g' : p.re.flags);
        var gm;
        while ((gm = gre.exec(input)) !== null) {
          spans.push({ start: gm.index, end: gm.index + gm[0].length, flagId: p.id });
          if (gm[0].length === 0) gre.lastIndex++;
        }
      }
    });
    if (score > 100) score = 100;
    // sort flags by weight desc for display
    flags.sort(function (a, b) { return b.weight - a.weight; });
    // sort spans, drop overlaps (keep earliest / longest)
    spans.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    var merged = [];
    spans.forEach(function (s) {
      var last = merged[merged.length - 1];
      if (last && s.start < last.end) {
        if (s.end > last.end) last.end = s.end;
      } else {
        merged.push({ start: s.start, end: s.end, flagId: s.flagId });
      }
    });
    return { score: score, verdict: verdictFor(score), flags: flags, matches: merged, text: input };
  }

  return { PATTERNS: PATTERNS, classify: classify, verdictFor: verdictFor };
});
