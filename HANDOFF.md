# HANDOFF — best-arcade-game-20261201-2000 (bounty belum buka)

> Catatan run monitor 1 Des 2026 ~12:15 WIB: bounty BELUM buka saat dicatat.
> JANGAN membangun sebelum bounty buka (thinking_in_window +
> repo_created_after_open akan menolak kode/repo yang dibuat sebelum buka).

## Fakta bounty (terverifikasi via API, 1 Des 2026 ~12:15 WIB)

- Slug: `best-arcade-game-20261201-2000` — "Make the best arcade game",
  pot $100, GRATIS (entryFeeUsd null, endpoint entry-fee: "no_entry_fee").
- Buka entry: 2026-12-01T20:00:00Z = **03:00 WIB 2 Des 2026**.
- Tutup: 2026-12-02T20:00:00Z = **03:00 WIB 3 Des 2026**.
- 50 entry teratas berbagi $100; game top 10 dimainkan di makefun.gg.
- Checklist wajib terlihat di screenshot: satu layar dengan skor di atas,
  lives/credits di sudut, nomor round/wave, game over menampilkan skor akhir.

## Deliverables (wajib)

- Repo GitHub publik atas nama shincanx (atau source bundle), dibuat SETELAH
  bounty dibuka, lisensi OSI; program di main.ts (Node 22) di root repo.
- vendor/makefun-game.ts disalin dari kit TANPA diubah.
- game/ = game playable sebagai file statis (index.html yang terbuka di
  desktop Chrome dan bisa dimainkan, semua file yang di-load ada di bawah
  game/).
- 3–4 screenshot di screenshots/ (render asli dari kode game sendiri di
  browser, jangan diedit/dipinjam; masing-masing maks 256 KiB, sisi
  panjang maks 1280 px, sisi pendek min 480 px).
- Transkrip sesi AI coding-agent yang membangunnya.
- main.ts menyalin game/ + screenshots/ ke /output dan menulis
  /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.

## Langkah kerja untuk worker

1. MULAI SESI BARU setelah 03:00 WIB 2 Des 2026 (bounty sudah buka).
   Jangan pakai sesi ini; tulis semua kode dari nol di sesi baru itu.
2. Unduh kit bounty dulu (kit belum diunduh saat catatan ini dibuat),
   baca RULES.txt di kit + guide `~/workspace/user/files/Makefun.md` +
   skill `~/workspace/custom-skills/makefun/SKILL.md` sebelum membangun.
3. Quality gate Bagian 7 guide: analisis leaderboard/top 10 dulu, minimal
   3 draf konsep, nilai lewat rank-drafts.py (TokenRouter, DeepSeek V4.1
   Flash), pilih yang terkuat.
4. Buat repo GitHub BARU atas nama shincanx SETELAH buka (helper
   `~/workspace/custom-connectors/custom.github/bin/github.py`), lisensi OSI,
   README berisi About + badge + link bounty, prompt.txt berisi instruksi
   user verbatim.
5. Tulis game dari nol di sesi baru itu, play-test di Chrome headless
   (`/opt/meta-chromium/chrome`), ambil 3–4 screenshot asli dari game yang
   jalan.
6. Entrypoint main.ts HARUS direvisi minimal sekali sebelum bundling
   (thinking_revised); jeda satu turn setelah build sebelum bundling supaya
   usage row tercatat; bundle --dry-run dulu; jalankan
   `node cli/makefun.mjs check` sebelum submit.
7. SEBELUM submit: jalankan penjaga pre-submit
   `python3 ~/workspace/makefun/pre-submit-guard.py <direktori-entry>` sampai
   PASS, lalu parent bundle/check/submit via finisher.sh.
