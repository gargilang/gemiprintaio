import InformasiGemiprint from "@/components/InformasiGemiprint";

export default function KebijakanPrivasi() {
  return (
    <InformasiGemiprint
      judul="Kebijakan Privasi"
      ringkasan="gemiprint AIO (gemiprintaio) dan integrasi Google Drive pada papan Senin.com."
    >
      <h2>Data yang digunakan</h2>
      <p>
        gemiprint mencatat identitas pengirim, isi postingan, komentar, tugas,
        waktu aktivitas, dan keanggotaan ruang untuk menjalankan papan kerja
        serta membatasi akses.
      </p>
      <p>
        Saat admin menghubungkan Google Drive, aplikasi meminta izin{" "}
        <code>drive.file</code> untuk membuat dan mengakses berkas yang dibuat
        atau dibagikan kepada aplikasi. Aplikasi membaca alamat email dan
        informasi kuota akun Google untuk menampilkan status koneksi kepada
        admin.
      </p>
      <h2>Penyimpanan dan akses</h2>
      <p>
        Google Drive menyimpan lampiran. Server gemiprint di Vercel memproses
        permintaan unggah dan unduh. Basis data aplikasi di Supabase menyimpan
        data papan, nama, jenis, ukuran dan identitas berkas, serta token akses
        berkelanjutan Google dalam bentuk terenkripsi.
      </p>
      <p>
        Semua pengguna aktif toko dapat melihat ruang Umum. Hanya anggota yang
        dapat membuka ruang privat melalui aplikasi. Pemilik akun Google yang
        terhubung dapat membuka seluruh lampiran langsung di Drive, termasuk
        lampiran ruang privat. Izin berbagi yang diberikan langsung di Drive
        berlaku terpisah.
      </p>
      <p>
        Integrasi ini menggunakan data Google untuk menyimpan dan menampilkan
        lampiran serta mengelola koneksi. gemiprint tidak menjual data Google
        atau menggunakannya untuk iklan.
      </p>
      <h2>Pencabutan izin dan penghapusan</h2>
      <p>
        Data papan dan lampiran tetap tersimpan sampai dihapus. Mengarsipkan
        postingan tidak menghapus berkasnya. Pemilik akun dapat mencabut izin
        melalui{" "}
        <a href="https://myaccount.google.com/connections">
          koneksi Akun Google
        </a>
        . Setelah izin berakhir, aplikasi tidak dapat membuka lampiran melalui
        koneksi tersebut. Pencabutan izin tidak menghapus berkas di Drive atau
        catatan di gemiprint.
      </p>
      <p>
        Untuk meminta akses, koreksi, atau penghapusan data dan token tersimpan,
        hubungi pengelola gemiprint di{" "}
        <a href="mailto:gemi@gemiprint.com">gemi@gemiprint.com</a>. Sebutkan
        ruang dan postingan terkait tanpa menyertakan kata sandi atau token.
      </p>
    </InformasiGemiprint>
  );
}
