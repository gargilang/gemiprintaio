# Pembaruan Senin.com (Interaktif & Multi-Skenario) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merombak halaman Senin.com (`/senin`) agar mendukung skenario multi-saluran (WhatsApp, Email, Datang Langsung, Telepon, Internal), tampilan Papan Status (Kanban), dan interaksi langsung di depan kartu tanpa membuka modal.

**Architecture:** Memperluas payload JSON event-sourcing pada `senin_aktivitas` secara backward-compatible (nol migrasi DB), menambahkan modul preset skenario murni (`src/lib/senin-skenario.ts`), memisahkan interaksi kartu dari pembungkus tombol tunggal di `Postingan.tsx`, serta menambahkan tampilan Kanban responsif di `page.tsx`.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS (mode terang + gelap), Zod, Jest (`node` + `jsdom`), Testing Library.

## Global Constraints

- Semua teks UI, label, pesan galat, dan komentar kode baru wajib memakai Bahasa Indonesia baku.
- Dilarang memakai emoji sebagai ikon di UI; gunakan komponen SVG dari `src/components/icons/ContentIcons.tsx`.
- Mode gelap (`dark:`) wajib dipasangkan pada setiap warna/latar/tepi baru.
- Tidak ada bilah atas "Siapa Pegang Apa" (workload bar) dan tidak ada integrasi otomatis ke POS/Pembelian/SPK.
- Tidak ada migrasi database; semua data lama di `senin_aktivitas` tetap terbaca dengan nilai bawaan (`saluran: ""`, `prioritas: "normal"`, `kontakNama: ""`, `kontakInfo: ""`, `jejak: []`).
- Semua 39 tes Senin yang sudah ada wajib tetap lulus.
- Bekerja secara lokal di worktree `.worktrees/senin-interaktif` (cabang `fitur/senin-interaktif`); jangan `git push` atau gabung ke `main`.

---

### Task 1: Model Data, Preset Skenario, Skema Zod, & Layanan Senin

**Files:**
- Modify: `src/lib/senin.ts`
- Create: `src/lib/senin-skenario.ts`
- Modify: `src/lib/schemas/senin.ts`
- Modify: `src/lib/services/senin-service.ts`
- Test: `src/app/api/senin/__tests__/route.test.ts`

**Interfaces:**
- Produces:
  - `src/lib/senin.ts`: types `Saluran`, `Prioritas`, `Jejak`; extended `Isi`, `Kiriman`, `Aksi`.
  - `src/lib/senin-skenario.ts`: `DAFTAR_SALURAN`, `LABEL_SALURAN`, `LABEL_PRIORITAS`, `SKENARIO_SENIN`, `labelSaluran(saluran: Saluran): string`, `labelPrioritas(prioritas: Prioritas): string`.
  - `src/lib/schemas/senin.ts`: `skemaSenin` accepting `saluran`, `prioritas`, `kontakNama`, `kontakInfo` on `buat`/`ubah` and optional `tugas`, `prioritas`, `saluran` on `atur`.
  - `src/lib/services/senin-service.ts`: `ambilPapan` returning hydrated `saluran`, `prioritas`, `kontakNama`, `kontakInfo`, `jejak`; `catatAksi` authorizing room members to update `tugas`/`prioritas`/`saluran`/`status` via `atur` while rejecting inactive/non-room user IDs in `tugas`.

- [ ] **Step 1: Tulis uji gagal di `src/app/api/senin/__tests__/route.test.ts`**

Tambahkan pengujian untuk:
1. Membuat & mengubah postingan dengan `saluran`, `prioritas`, `kontakNama`, `kontakInfo` serta nilai bawaan aman untuk data lama yang tidak memiliki field tersebut.
2. Non-pembuat (anggota ruang aktif) dapat mengklaim/mengoper `tugas` dan mengubah `prioritas`/`status` lewat `aksi: "atur"`, serta sistem menolak user nonaktif atau di luar ruang privat pada `atur.tugas` dengan 403.
3. Penyusunan `jejak` aktivitas dari `buat`, `atur`, dan `ubah`.

- [ ] **Step 2: Jalankan uji untuk memastikan gagal**

Run: `npx jest src/app/api/senin/__tests__/route.test.ts`
Expected: FAIL karena field baru & validasi `atur.tugas` belum ada.

- [ ] **Step 3: Implementasikan tipe, skenario, skema Zod, dan layanan**

1. Perbarui `src/lib/senin.ts` dengan `Saluran`, `Prioritas`, `Jejak`, perpanjangan `Isi`, `Kiriman`, dan `Aksi`.
2. Buat `src/lib/senin-skenario.ts` berisi daftar saluran, label Bahasa Indonesia, dan preset skenario cepat (`whatsapp`, `email`, `datang_langsung`, `telepon`, `internal`).
3. Perbarui `src/lib/schemas/senin.ts` dengan validasi Zod untuk field baru dan `atur` (`tugas`, `prioritas`, `saluran`).
4. Perbarui `src/lib/services/senin-service.ts`:
   - Nilai bawaan pada `susun()` agar data lama aman.
   - Penyusunan `jejak` pada `buat`, `atur`, `ubah`.
   - Validasi `a.tugas` pada `aksi: "atur"` (aktif & anggota ruang privat jika ruang privat) tanpa memerlukan izin `pengelola`.

- [ ] **Step 4: Jalankan uji & type-check**

Run: `npx jest src/app/api/senin/__tests__/route.test.ts && npm run type-check`
Expected: PASS semua tes, 0 error TypeScript.

- [ ] **Step 5: Komit Task 1**

```bash
git add src/lib/senin.ts src/lib/senin-skenario.ts src/lib/schemas/senin.ts src/lib/services/senin-service.ts src/app/api/senin/__tests__/route.test.ts
git commit -m "feat(senin): tambah saluran, prioritas, kontak, klaim tugas, dan jejak aktivitas"
```

---

### Task 2: Ikon SVG Saluran & Pembaruan Formulir Multi-Skenario

**Files:**
- Modify: `src/components/icons/ContentIcons.tsx`
- Modify: `src/app/senin/bersama.tsx`
- Modify: `src/app/senin/Formulir.tsx`
- Test: `src/app/senin/__tests__/papan.test.tsx`

**Interfaces:**
- Consumes: `Saluran`, `Prioritas`, `SKENARIO_SENIN`, `LABEL_SALURAN`, `LABEL_PRIORITAS` from Task 1.
- Produces:
  - `src/components/icons/ContentIcons.tsx`: `ChatIcon`, `MailIcon`, `StoreIcon`, `PhoneIcon`, `KanbanIcon`, `GridIcon`, `ListIcon`, `CopyIcon`.
  - `src/app/senin/bersama.tsx`: `gayaSaluran(saluran)`, `gayaPrioritas(prioritas)`, `IkonSaluran({ saluran, size, className })`.
  - `src/app/senin/Formulir.tsx`: pemilih skenario cepat (WhatsApp, Email, Datang Langsung, Telepon, Internal), pemilih prioritas, dan input opsional `kontakNama` & `kontakInfo`.

- [ ] **Step 1: Tambahkan uji formulir multi-skenario di `src/app/senin/__tests__/papan.test.tsx`**

Uji:
- Memilih skenario cepat `WhatsApp` di modal `Buat Postingan` mengisi saluran `whatsapp`, warna `hijau`, serta daftar centang bawaan, dan memungkinkan isi nama/kontak pelanggan serta prioritas `Mendesak`, lalu mengirim payload lengkap ke `/api/senin`.
- Memilih skenario tidak menimpa isi teks yang sudah diketik user.

- [ ] **Step 2: Jalankan uji untuk memastikan gagal**

Run: `npx jest src/app/senin/__tests__/papan.test.tsx`
Expected: FAIL karena tombol skenario & kolom baru belum ada.

- [ ] **Step 3: Tambahkan ikon SVG, helper gaya di `bersama.tsx`, dan perbarui `Formulir.tsx`**

1. Tambahkan ikon SVG (`ChatIcon`, `MailIcon`, `StoreIcon`, `PhoneIcon`, `KanbanIcon`, `GridIcon`, `ListIcon`, `CopyIcon`) di `src/components/icons/ContentIcons.tsx`.
2. Tambahkan helper `gayaSaluran`, `gayaPrioritas`, `IkonSaluran` dengan dukungan penuh mode gelap di `src/app/senin/bersama.tsx`.
3. Perbarui `src/app/senin/Formulir.tsx` dengan pemilih skenario cepat (saat `!lama`) atau pemilih saluran, 3 tombol prioritas (`Normal` / `Segera` / `Mendesak`), serta kolom opsional nama pelanggan & kontak (tampil langsung saat saluran pelanggan dipilih atau dapat dibuka kapan saja).

- [ ] **Step 4: Jalankan uji & type-check**

Run: `npx jest src/app/senin/__tests__/papan.test.tsx && npm run type-check`
Expected: PASS semua tes (lama + baru), 0 error.

- [ ] **Step 5: Komit Task 2**

```bash
git add src/components/icons/ContentIcons.tsx src/app/senin/bersama.tsx src/app/senin/Formulir.tsx src/app/senin/__tests__/papan.test.tsx
git commit -m "feat(senin): tambah ikon saluran dan formulir skenario cepat multi-saluran"
```

---

### Task 3: Kartu Langsung Interaktif dari Depan & Jejak Aktivitas di Rincian

**Files:**
- Modify: `src/app/senin/Postingan.tsx`
- Test: `src/app/senin/__tests__/papan.test.tsx`

**Interfaces:**
- Consumes: `kirim: Kirim` passed to `Kartu`, `IkonSaluran`, `gayaSaluran`, `gayaPrioritas`, `labelSaluran`, `labelPrioritas`, `Kiriman["jejak"]`.
- Produces:
  - `Kartu` accepting `{ papan, k, buka, kirim, sematkan?, onGalat? }` with direct card-front controls: checklist toggle, poll vote, status selector, 1-click "Ambil & Kerjakan", inline `+ Oper` assignee toggle, copy contact button, and clickable title / `Rincian` button.
  - `Rincian` displaying channel & priority controls, quick assignee toggle, contact info with copy button, and collapsible `Jejak Aktivitas` timeline.

- [ ] **Step 1: Tambahkan uji interaksi langsung di kartu & jejak aktivitas di `src/app/senin/__tests__/papan.test.tsx`**

Uji:
- Tanpa membuka modal rincian, pengguna dapat:
  1. Mencentang butir daftar langsung di kartu (`aksi: "centang"`).
  2. Memilih opsi voting langsung di kartu (`aksi: "pilih"`).
  3. Mengubah status langsung di kartu (`aksi: "atur"` dengan `status`).
  4. Mengklik tombol `Ambil & Kerjakan` langsung di kartu (`aksi: "atur"` menambah `uid` ke `tugas` dan mengubah status `Belum Dimulai` → `Dikerjakan`).
  5. Membuka popover `+ Oper` langsung di kartu dan menugaskan rekan lain (`aksi: "atur"` dengan `tugas`).
- Membuka modal rincian tetap berfungsi saat mengklik judul kartu dan menampilkan `Jejak Aktivitas`.

- [ ] **Step 2: Jalankan uji untuk memastikan gagal**

Run: `npx jest src/app/senin/__tests__/papan.test.tsx`
Expected: FAIL karena kartu masih terbungkus 1 tombol besar.

- [ ] **Step 3: Refaktor `Kartu` dan perbarui `Rincian` di `src/app/senin/Postingan.tsx`**

1. Lepas bungkus `<button>` tunggal pada `Kartu`; jadikan header/judul dan tombol `Rincian` sebagai pemicu `buka()`.
2. Render badge saluran (ikon SVG + label), badge prioritas (`Segera` / `Mendesak`), info pelanggan/kontak dengan tombol salin 1-klik.
3. Jadikan daftar centang (maksimal 5 tampil di kartu, sisanya tombol `+N lainnya`) dan pilihan voting langsung interaktif lewat `kirim`.
4. Render bilah aksi cepat di bagian bawah kartu (saat `!k.arsip`): dropdown status, tombol `Ambil & Kerjakan` (jika belum masuk `k.tugas` dan belum `Selesai`), tombol `+ Oper` dengan popover pemilih anggota ruang, dan tombol `Rincian` (plus jumlah komentar).
5. Perbarui `Rincian` dengan badge saluran, pemilih prioritas, tombol `+ Oper` penanggung jawab, info kontak + salin, dan bagian `Jejak Aktivitas` (menggunakan `k.jejak`).

- [ ] **Step 4: Jalankan uji & type-check**

Run: `npx jest src/app/senin/__tests__/papan.test.tsx && npm run type-check`
Expected: PASS semua tes.

- [ ] **Step 5: Komit Task 3**

```bash
git add src/app/senin/Postingan.tsx src/app/senin/__tests__/papan.test.tsx
git commit -m "feat(senin): buat kartu langsung interaktif dari depan dan tampilkan jejak aktivitas"
```

---

### Task 4: Tampilan Papan Status (Kanban) & Filter Saluran/Operasional di `page.tsx`

**Files:**
- Modify: `src/app/senin/page.tsx`
- Test: `src/app/senin/__tests__/papan.test.tsx`

**Interfaces:**
- Consumes: updated `Kartu` from Task 3, `DAFTAR_SALURAN`, `LABEL_SALURAN`, `KanbanIcon`, `GridIcon`, `ListIcon`.
- Produces: complete interactive `/senin` page with 3 view modes (`Papan` default, `Kartu`, `Daftar`), mobile status tabs in `Papan` mode, channel filter dropdown, `Belum Diambil` & `Mendesak` filter chips, modal `aria-hidden` background isolation, and NO top workload summary bar.

- [ ] **Step 1: Tambahkan uji mode Papan Kanban & filter saluran/operasional di `src/app/senin/__tests__/papan.test.tsx`**

Uji:
- Mode bawaan `Papan` menampilkan 4 kolom status (`Belum Dimulai`, `Dikerjakan`, `Menunggu`, `Selesai`) beserta kartu di kolom yang sesuai.
- Beralih mode tampilan antara `Papan`, `Kartu`, dan `Daftar`.
- Menyaring berdasarkan dropdown saluran (`WhatsApp`), chip `Belum Diambil`, chip `Mendesak`, serta pencarian berdasarkan nama/kontak pelanggan.

- [ ] **Step 2: Jalankan uji untuk memastikan gagal**

Run: `npx jest src/app/senin/__tests__/papan.test.tsx`
Expected: FAIL karena tampilan Papan & filter baru belum ada di `page.tsx`.

- [ ] **Step 3: Perbarui `src/app/senin/page.tsx`**

1. Tambahkan state `tampilan: "papan" | "kartu" | "daftar"` (bawaan `"papan"`), `saluran: Saluran | ""`, dan `tabStatus` untuk tab responsif layar sempit pada mode `Papan`.
2. Tambahkan chip filter `Belum Diambil` dan `Mendesak` ke daftar chip filter (tanpa menambah bilah atas "Siapa Pegang Apa").
3. Tambahkan dropdown saring `Saluran` dan pemilih 3 mode tampilan (`Papan` / `Kartu` / `Daftar`) dengan ikon SVG.
4. Perluas filter pencarian `kata` untuk mencakup `kontakNama`, `kontakInfo`, dan label saluran.
5. Render mode `Papan` sebagai 4 kolom Kanban responsif (tab status di layar sempit, 4 kolom di `xl:` / 2 kolom di `md:`) dengan kartu disematkan diprioritaskan di atas tiap kolom; untuk filter `Arsip` atau `Selesai` tampilkan langsung tanpa 3 kolom kosong.
6. Beri `aria-hidden={mode !== null ? true : undefined}` pada wadah papan saat modal terbuka agar latar belakang tidak mengganggu pembaca layar maupun pengujian modal.
7. Oper `kirim` dan handler `onGalat` ke semua `Kartu`.

- [ ] **Step 4: Jalankan seluruh suite pengujian, type-check, lint, dan build**

Run: `npx jest src/app/senin src/app/api/senin src/lib/__tests__/sebutan-senin.test.ts && npm run type-check && npm run build`
Expected: Semua tes lulus, 0 error TypeScript, build Next.js sukses bersih.

- [ ] **Step 5: Komit Task 4**

```bash
git add src/app/senin/page.tsx src/app/senin/__tests__/papan.test.tsx
git commit -m "feat(senin): tambah tampilan papan status kanban dan filter multi-saluran"
```
