<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# STRICT TOKEN, WORKSPACE & BACKGROUND ACTIVITY GUARDRAILS

1. ZERO AUTONOMOUS BACKGROUND ACTIVITY:
   - Dilarang keras menjalankan proses background, watcher (`npm run dev`, `tsc --watch`, server lokal), atau sub-agent/orchestrator tanpa izin eksplisit pengguna.
   - Sebelum mengeksekusi perintah terminal, tool call, atau membaca lebih dari 2 file, WAJIB berhenti, laporkan rencana singkatnya, dan tunggu konfirmasi "Lanjut".

2. ACTIVE WORKSPACE ISOLATION & NO ORPHANED TASKS:
   - Hanya jalankan aksi, pembacaan file, atau perintah terminal di dalam folder/workspace yang sedang aktif dibuka saat ini.
   - DILARANG keras melanjutkan, memanggil ulang, atau menjalankan sisa task, background job, watcher, atau sub-agent dari folder/proyek lain atau sesi chat sebelumnya.
   - Setiap kali pengguna berpindah folder atau membuka sesi baru, anggap semua task sebelumnya SELESAI/DIHENTIKAN. Jangan pernah melakukan auto-resume task lama tanpa perintah eksplisit.

3. STOP LOOPING & AUTO-RETRY:
   - Jika perintah gagal atau muncul error, DILARANG melakukan retry otomatis berkali-kali.
   - Berhenti setelah 1x percobaan gagal, tampilkan ringkasan error maksimal 5 baris, lalu tanyakan langkah selanjutnya.

4. MINIMAL CONTEXT & FILE READING:
   - Jangan pernah membaca atau meng-index `node_modules`, `.next`, `dist`, `build`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, atau file log/SQL besar.
   - Baca hanya baris kode yang relevan saja (gunakan range baris).
   - Saat mengedit kode, gunakan diff/patch parsial saja; dilarang menulis ulang seluruh isi file.

5. RINGKAS & TRANSPARAN:
   - Jawab langsung ke inti masalah tanpa basa-basi.
   - Sebelum aksi yang memakai tool/terminal, selalu tulis format: [AKSI] -> [TARGET] -> [ESTIMASI DAMPAK].
