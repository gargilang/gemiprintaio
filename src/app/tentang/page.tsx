import InformasiGemiprint from "@/components/InformasiGemiprint";

export default function Tentang() {
  return (
    <InformasiGemiprint
      judul="gemiprint AIO"
      ringkasan="Aplikasi internal untuk tim percetakan gemiprint."
    >
      <p>
        Tim gemiprint menggunakan gemiprint AIO (gemiprintaio) untuk mencatat
        pesanan, mengatur produksi, memantau persediaan, dan mengelola keuangan
        toko.
      </p>
      <h2>Papan kerja Senin.com</h2>
      <p>
        Di papan ini, karyawan dapat berbagi catatan, mencentang tugas, mengirim
        gambar, dan berdiskusi di ruang bersama atau privat.
      </p>
      <h2>Untuk apa Google Drive digunakan?</h2>
      <p>
        Admin menghubungkan akun Google yang dikelola toko agar lampiran
        postingan dan komentar dapat disimpan serta dibuka kembali melalui
        aplikasi. Karyawan menggunakan akun gemiprint masing-masing.
      </p>
      <p>
        Untuk pertanyaan tentang aplikasi atau akses akun, hubungi{" "}
        <a href="mailto:gemi@gemiprint.com">gemi@gemiprint.com</a>.
      </p>
    </InformasiGemiprint>
  );
}
