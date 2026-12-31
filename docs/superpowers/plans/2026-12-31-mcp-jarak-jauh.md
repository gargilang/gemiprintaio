# Rencana MCP jarak jauh gemiprint

> Gunakan subagent-driven-development dengan tinjauan tiap tahap.

**Tujuan** Setiap pegawai dapat menghubungkan klien MCP yang sesuai ke https://app.gemiprint.com/api/mcp tanpa komputer perantara.
**Arsitektur** OAuth dengan PKCE S256, kode sekali pakai, sesi MCP terpisah, izin dibatasi oleh akun aktif, HTTP tanpa status di Vercel dan tautan persetujuan pada domain aplikasi.
**Teknologi** Next.js, Node.js 22, jose, SDK MCP, Zod.

## Batasan
Tidak ada akses SQL atau penerusan permintaan bebas. Tanpa token sesi biasa di klien AI. Tanpa pencatatan transaksi keuangan atau stok dari draf.

### 1. Otorisasi
- [ ] Uji PKCE, tujuan pengalihan, kedaluwarsa, penukaran ganda dan pemisahan token. Daftarkan metadata, klien publik, izin dan penukaran.
### 2. Alat
- [ ] Uji daftar alat dan pemisahan akses, gunakan layanan internal dan tiga draf yang ada.
### 3. Persetujuan
- [ ] Uji penolakan akun berbeda dan permintaan ulang. Tampilkan ruang dan isi sebelum mencatat melalui layanan Senin.com.
### 4. Integrasi
- [ ] Uji HTTP dan autentikasi, dokumentasikan cakupan API, verifikasi build dan penerapan.
