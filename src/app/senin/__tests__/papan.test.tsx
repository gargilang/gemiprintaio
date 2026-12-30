import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import Halaman from "../page";

it("membuka formulir yang menerima tangkapan layar tanpa mewajibkan judul", async () => {
  render(<Halaman />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Buat Postingan" }),
  );
  const terbitkan = screen.getByRole("button", { name: "Terbitkan" });
  expect(terbitkan).toBeDisabled();
  fireEvent.paste(screen.getByPlaceholderText("Tulis sesuatu…"), {
    clipboardData: {
      files: [new File(["gambar"], "pesanan.png", { type: "image/png" })],
    },
  });
  expect(screen.getByText("pesanan.png")).toBeVisible();
  expect(terbitkan).toBeEnabled();
});

const papan = {
  uid: "andi",
  admin: false,
  pengguna: [
    { id: "andi", nama: "Andi Pratama", namaPengguna: "andi_ops" },
    { id: "siti", nama: "Siti Rahma", namaPengguna: "siti_desain" },
  ],
  ruang: [{ id: "umum", nama: "Umum", privat: false, anggota: [] }],
  kiriman: [
    {
      id: "abc",
      judul: "Cetak Banner",
      isi: "Hari ini",
      ruang: "umum",
      warna: "biru",
      daftar: ["Potong"],
      pilihan: ["Pagi", "Siang"],
      tugas: [],
      pembuat: "siti",
      waktu: new Date().toISOString(),
      status: "Belum Dimulai",
      centang: {},
      dipilih: {},
      komentar: [],
      lampiran: [],
      arsip: false,
      semat: false,
      baru: false,
      bersama: false,
    },
  ],
};
const asli = global.fetch;
beforeEach(() => {
  global.fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => papan });
});
afterEach(() => {
  global.fetch = asli;
});
it("memberi anggota akses komentar, pilihan dan daftar centang tanpa izin menyunting", async () => {
  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));
  expect(screen.queryByRole("button", { name: "Sunting" })).toBeNull();
  expect(screen.getByRole("radio", { name: /Pagi/ })).toBeEnabled();
  expect(screen.getByRole("checkbox", { name: "Potong" })).toBeEnabled();
  fireEvent.change(screen.getByLabelText("Isi komentar"), {
    target: { value: "Siap" },
  });
  expect(screen.getByRole("button", { name: "Kirim Komentar" })).toBeEnabled();
});
it("menampilkan anggota yang dapat dipilih hanya saat membuat ruang privat", async () => {
  render(<Halaman />);
  fireEvent.click(await screen.findByRole("button", { name: "Buat Ruang" }));
  expect(screen.queryByRole("checkbox", { name: "Siti Rahma" })).toBeNull();
  fireEvent.click(screen.getByRole("checkbox", { name: "Ruang privat" }));
  expect(screen.getByRole("checkbox", { name: "Siti Rahma" })).toBeEnabled();
  expect(screen.queryByRole("checkbox", { name: "Andi Pratama" })).toBeNull();
});

it("mempertahankan catatan saat unggah gagal lalu mencoba lagi", async () => {
  render(<Halaman />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Buat Postingan" }),
  );
  const isi = screen.getByLabelText("Isi postingan");
  fireEvent.change(isi, { target: { value: "Bukti cetak" } });
  fireEvent.paste(isi, {
    clipboardData: {
      files: [new File(["gambar"], "tes.png", { type: "image/png" })],
    },
  });
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValueOnce({
    ok: false,
    json: async () => ({ error: "Drive belum terhubung." }),
  });
  fireEvent.click(screen.getByRole("button", { name: "Terbitkan" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Drive belum terhubung.",
  );
  expect(isi).toHaveValue("Bukti cetak");
  expect(screen.getByText("tes.png")).toBeVisible();
});
it("memberi peringatan saat perubahan pilihan akan menghapus suara", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      ...papan,
      admin: true,
      kiriman: [{ ...papan.kiriman[0], dipilih: { siti: 0 } }],
    }),
  });
  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));
  fireEvent.click(screen.getByRole("button", { name: "Sunting" }));
  fireEvent.change(screen.getByLabelText("Pilihan Tunggal"), {
    target: { value: "Pagi\nMalam" },
  });
  expect(screen.getByText(/menghapus suara/i)).toBeVisible();
});

it("langsung mengarahkan postingan ke ruang privat yang baru dibuat", async () => {
  render(<Halaman />);
  fireEvent.click(await screen.findByRole("button", { name: "Buat Ruang" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Ruang privat" }));
  fireEvent.change(screen.getByLabelText("Nama ruang"), {
    target: { value: "Tim A" },
  });
  const tiruan = global.fetch as jest.Mock;
  tiruan
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, id: "tim" }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...papan,
        ruang: [
          ...papan.ruang,
          { id: "tim", nama: "Tim A", privat: true, anggota: ["andi"] },
        ],
      }),
    });
  fireEvent.click(screen.getAllByRole("button", { name: "Buat Ruang" })[1]);
  await waitFor(() => expect(screen.queryByLabelText("Nama ruang")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Buat Postingan" }));
  expect(screen.getByLabelText("Ruang")).toHaveValue("tim");
  expect(screen.getByText(/hanya anggota ruang/i)).toBeVisible();
});

it("mengeluarkan akun nonaktif dari penugasan saat menyunting", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      ...papan,
      admin: true,
      kiriman: [{ ...papan.kiriman[0], tugas: ["andi", "keluar"] }],
    }),
  });
  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));
  fireEvent.click(screen.getByRole("button", { name: "Sunting" }));
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Simpan" })).toBeNull(),
  );
  expect(JSON.parse(tiruan.mock.calls[1][1].body).tugas).toEqual(["andi"]);
});

it("menampilkan versi lampiran v2, riwayat versi, dan deteksi revisi saat seret berkas ke komentar", async () => {
  const sidik1 = "a".repeat(64);
  const sidik2 = "b".repeat(64);
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.startsWith("/api/senin/lampiran")) {
      const bytes = Uint8Array.from("Isi catatan v2", (ch) => ch.charCodeAt(0));
      return {
        ok: true,
        arrayBuffer: async () => bytes.buffer,
      };
    }
    return {
      ok: true,
      json: async () => ({
        ...papan,
        kiriman: [
          {
            ...papan.kiriman[0],
            lampiran: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                nama: "brief.txt",
                jenis: "text/plain",
                ukuran: 120,
                sidik: sidik1,
              },
            ],
            komentar: [
              {
                id: "kom1",
                uid: "andi",
                waktu: new Date().toISOString(),
                isi: "Revisi brief",
                lampiran: [
                  {
                    id: "22222222-2222-4222-8222-222222222222",
                    nama: "brief.txt",
                    jenis: "text/plain",
                    ukuran: 256,
                    sidik: sidik2,
                  },
                ],
              },
            ],
            riwayatLampiran: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                nama: "brief.txt",
                jenis: "text/plain",
                ukuran: 120,
                sidik: sidik1,
                oleh: "siti",
                waktu: "2026-12-30T01:00:00.000Z",
                sumber: "postingan",
              },
              {
                id: "22222222-2222-4222-8222-222222222222",
                nama: "brief.txt",
                jenis: "text/plain",
                ukuran: 256,
                sidik: sidik2,
                oleh: "andi",
                waktu: "2026-12-30T02:00:00.000Z",
                sumber: "komentar",
                komentarId: "kom1",
              },
            ],
          },
        ],
      }),
    };
  });

  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));

  // Badge v2 dan tombol Riwayat (2 versi) tampil di detail postingan.
  const tombolRiwayat = await screen.findByRole("button", {
    name: /Riwayat \(2 versi\)/i,
  });
  expect(tombolRiwayat).toBeVisible();
  fireEvent.click(tombolRiwayat);
  expect(await screen.findByText("Terbaru")).toBeVisible();
  expect(screen.getByText("v1")).toBeVisible();

  // Seret berkas baru bernama sama ke kotak komentar menampilkan sorotan dan label versi baru.
  const kotakKomentar = screen.getByLabelText("Isi komentar");
  fireEvent.dragEnter(kotakKomentar);
  expect(
    screen.getByText(/Lepaskan berkas di sini untuk melampirkan/i),
  ).toBeVisible();
  fireEvent.drop(kotakKomentar, {
    dataTransfer: {
      files: [new File(["isi revisi ketiga"], "brief.txt", { type: "text/plain" })],
    },
  });
  expect(await screen.findByText("Versi baru → v3")).toBeVisible();

  // Klik Pratinjau pada versi terbaru membuka jendela pratinjau teks.
  fireEvent.click(screen.getAllByRole("button", { name: "Pratinjau" })[0]);
  expect(
    await screen.findByRole("button", { name: "Tutup pratinjau" }),
  ).toBeVisible();
  expect(screen.getAllByText("Isi catatan v2").length).toBeGreaterThanOrEqual(
    1,
  );
});

it("mendukung sebutan @username dengan warna unik tiap akun dan sorotan ekstra tebal untuk akun aktif", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      ...papan,
      kiriman: [
        {
          ...papan.kiriman[0],
          isi: "Tolong @andi_ops dan @siti_desain periksa hasil cetak hari ini.",
        },
      ],
    }),
  });

  render(<Halaman />);
  expect(await screen.findByText("@ Kamu disebut")).toBeVisible();

  const sebutanSaya = screen.getByText("@andi_ops");
  const sebutanLain = screen.getByText("@siti_desain");
  expect(sebutanSaya).toHaveAttribute("data-sebutan-saya", "true");
  expect(sebutanLain).not.toHaveAttribute("data-sebutan-saya");
  expect(sebutanSaya.getAttribute("data-sebutan-akun")).not.toBe(
    sebutanLain.getAttribute("data-sebutan-akun"),
  );
  expect(sebutanSaya.className).toContain("font-extrabold");
  expect(sebutanSaya.className).toContain("ring-2");

  fireEvent.click(screen.getByText("Cetak Banner"));
  const kotak = screen.getByLabelText("Isi komentar");
  fireEvent.change(kotak, {
    target: { value: "Siap @si", selectionStart: 8 },
  });

  const opsi = await screen.findByRole("option", { name: /@siti_desain/i });
  expect(opsi).toBeVisible();
  fireEvent.mouseDown(opsi);
  expect(kotak).toHaveValue("Siap @siti_desain ");
  // Menu saran langsung tertutup setelah memilih orang.
  expect(screen.queryByRole("listbox")).toBeNull();

  // Mengetik @ lagi tidak menampilkan Siti yang sudah disebut, hanya Andi.
  fireEvent.change(kotak, {
    target: { value: "Siap @siti_desain dan @", selectionStart: 23 },
  });
  expect(
    await screen.findByRole("option", { name: /@andi_ops/i }),
  ).toBeVisible();
  expect(screen.queryByRole("option", { name: /@siti_desain/i })).toBeNull();
});

it("menyediakan tombol pin di luar kartu, color picker warna bebas, dan hapus postingan dengan konfirmasi", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValue({
    ok: true,
    json: async () => ({
      ...papan,
      admin: true,
      kiriman: [{ ...papan.kiriman[0], tugas: ["andi"] }],
    }),
  });

  render(<Halaman />);
  const kartu = (await screen.findByText("Cetak Banner")).closest("article");
  expect(kartu).not.toBeNull();
  expect(within(kartu!).getByText("Untuk:")).toBeVisible();
  expect(within(kartu!).getByText("Andi Pratama")).toBeVisible();

  // Tombol toggle pin berada di luar kartu.
  const tombolPin = screen.getByRole("button", { name: "Pin postingan" });
  fireEvent.click(tombolPin);
  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(([, init]) =>
        String(init?.body ?? "").includes('"semat":true'),
      ),
    ).toBe(true),
  );

  // Color picker menerima warna hex kustom saat membuat postingan.
  fireEvent.click(screen.getByRole("button", { name: "Buat Postingan" }));
  fireEvent.change(screen.getByLabelText("Judul"), {
    target: { value: "Kartu Warna" },
  });
  fireEvent.change(screen.getByLabelText("Pilih warna kustom"), {
    target: { value: "#ff5500" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Terbitkan" }));
  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(([, init]) =>
        String(init?.body ?? "").includes('"warna":"#ff5500"'),
      ),
    ).toBe(true),
  );

  // Buka rincian: tidak ada tombol Sematkan di dalam modal, ada tombol Hapus dengan dialog konfirmasi.
  fireEvent.click(screen.getByText("Cetak Banner"));
  expect(screen.queryByRole("button", { name: "Sematkan" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Hapus" }));
  fireEvent.click(await screen.findByRole("button", { name: "Ya, Hapus" }));
  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(([, init]) =>
        String(init?.body ?? "").includes('"aksi":"hapus"'),
      ),
    ).toBe(true),
  );
});

it("menonaktifkan pratinjau otomatis untuk berkas > 15 MB dan memakai resumable upload untuk berkas > 3,5 MB", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/senin/lampiran/sesi" && init?.method === "POST") {
      return {
        ok: true,
        json: async () => ({
          urlUnggah: "https://www.googleapis.com/upload/drive/v3/files?upload_id=tes",
        }),
      };
    }
    if (url.startsWith("https://www.googleapis.com/upload/drive/v3/files")) {
      return { ok: true, status: 200, json: async () => ({ id: "drv_besar" }) };
    }
    if (url === "/api/senin/lampiran/sesi" && init?.method === "PUT") {
      return {
        ok: true,
        json: async () => ({
          id: "33333333-3333-4333-8333-333333333333",
          nama: "spanduk-besar.pdf",
          jenis: "application/pdf",
          ukuran: 5 * 1024 * 1024,
        }),
      };
    }
    if (url === "/api/senin" && init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true, id: "baru1" }) };
    }
    return {
      ok: true,
      json: async () => ({
        ...papan,
        kiriman: [
          {
            ...papan.kiriman[0],
            lampiran: [
              {
                id: "44444444-4444-4444-8444-444444444444",
                nama: "cetak-raksasa.pdf",
                jenis: "application/pdf",
                ukuran: 20 * 1024 * 1024,
              },
            ],
          },
        ],
      }),
    };
  });

  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));
  expect(await screen.findByText(/Tanpa pratinjau otomatis/i)).toBeVisible();
  expect(
    tiruan.mock.calls.some(([u]) => String(u).startsWith("/api/senin/lampiran?")),
  ).toBe(false);

  // Uji unggah berkas 5 MB memakai jalur Resumable Upload (/api/senin/lampiran/sesi).
  const berkasBesar = new File([new Uint8Array(5 * 1024 * 1024)], "spanduk-besar.pdf", {
    type: "application/pdf",
  });
  fireEvent.drop(screen.getByLabelText("Isi komentar"), {
    dataTransfer: { files: [berkasBesar] },
  });
  expect(await screen.findByText("spanduk-besar.pdf")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Kirim Komentar" }));

  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(
        ([u, init]) =>
          String(u) === "/api/senin/lampiran/sesi" && init?.method === "PUT",
      ),
    ).toBe(true),
  );
});

it("memilih skenario cepat WhatsApp mengisi saluran, daftar centang bawaan, kolom kontak, prioritas, dan mengirim payload lengkap", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/senin" && init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true, id: "wa1" }) };
    }
    return { ok: true, json: async () => papan };
  });

  render(<Halaman />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Buat Postingan" }),
  );

  // Pilih skenario WhatsApp
  const tombolWa = screen.getByRole("button", { name: "WhatsApp" });
  fireEvent.click(tombolWa);
  expect(tombolWa).toHaveAttribute("aria-pressed", "true");

  // Daftar centang otomatis terbuka dan terisi bawaan WhatsApp
  const daftarInput = screen.getByLabelText("Daftar Centang") as HTMLTextAreaElement;
  expect(daftarInput.value).toContain("Terima & periksa berkas/ukuran");
  expect(daftarInput.value).toContain("Konfirmasi harga & ACC");

  // Kolom kontak otomatis tampil untuk saluran WhatsApp
  const namaKontak = screen.getByLabelText("Nama pelanggan atau pengirim");
  const infoKontak = screen.getByLabelText("Info kontak");
  fireEvent.change(namaKontak, { target: { value: "Bu Sari" } });
  fireEvent.change(infoKontak, { target: { value: "0812-3456-7890" } });

  // Pilih prioritas Mendesak
  const tombolMendesak = screen.getByRole("button", { name: "Mendesak" });
  fireEvent.click(tombolMendesak);
  expect(tombolMendesak).toHaveAttribute("aria-pressed", "true");

  // Isi judul dan terbitkan
  fireEvent.change(screen.getByLabelText("Judul"), {
    target: { value: "Cetak X-Banner 60x160" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Terbitkan" }));

  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(
        ([u, init]) => String(u) === "/api/senin" && init?.method === "POST",
      ),
    ).toBe(true),
  );

  const postCall = tiruan.mock.calls.find(
    ([u, init]) => String(u) === "/api/senin" && init?.method === "POST",
  );
  const body = JSON.parse(String(postCall?.[1]?.body ?? "{}"));
  expect(body).toMatchObject({
    aksi: "buat",
    saluran: "whatsapp",
    prioritas: "mendesak",
    kontakNama: "Bu Sari",
    kontakInfo: "0812-3456-7890",
    warna: "hijau",
  });
  expect(body.daftar).toEqual([
    "Terima & periksa berkas/ukuran",
    "Konfirmasi harga & ACC",
    "Proses cetak / pengerjaan",
    "Kabari pelanggan siap ambil",
  ]);
});

it("mengganti skenario tidak menimpa isi postingan maupun daftar centang yang sudah disunting pengguna", async () => {
  render(<Halaman />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Buat Postingan" }),
  );

  const kotakIsi = screen.getByLabelText("Isi postingan");
  fireEvent.change(kotakIsi, {
    target: { value: "Catatan penting dari pelanggan" },
  });

  // Pilih WhatsApp dulu agar daftar bawaan terisi
  fireEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  const daftarInput = screen.getByLabelText("Daftar Centang");
  // Sunting daftar centang menjadi butir khusus pengguna
  fireEvent.change(daftarInput, {
    target: { value: "Cek bahan fleksi 340gr\nFinishing mata ayam" },
  });

  // Ganti skenario ke Email
  const tombolEmail = screen.getByRole("button", { name: "Email" });
  fireEvent.click(tombolEmail);
  expect(tombolEmail).toHaveAttribute("aria-pressed", "true");

  // Isi postingan dan daftar centang buatan pengguna tetap utuh
  expect(kotakIsi).toHaveValue("Catatan penting dari pelanggan");
  expect(daftarInput).toHaveValue(
    "Cek bahan fleksi 340gr\nFinishing mata ayam",
  );
});

it("membatalkan skenario mereset daftar bawaan yang belum disunting dan mengosongkan daftar centang tetap menjaga kolom terbuka", async () => {
  render(<Halaman />);
  fireEvent.click(
    await screen.findByRole("button", { name: "Buat Postingan" }),
  );

  const tombolWa = screen.getByRole("button", { name: "WhatsApp" });
  fireEvent.click(tombolWa);
  expect(tombolWa).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("Daftar Centang")).toBeVisible();

  // Klik ulang WhatsApp tanpa menyunting daftar mereset saluran dan menutup daftar bawaan
  fireEvent.click(tombolWa);
  expect(tombolWa).toHaveAttribute("aria-pressed", "false");
  expect(screen.queryByLabelText("Daftar Centang")).toBeNull();
  expect(
    screen.getByRole("button", { name: "Daftar Centang" }),
  ).toBeVisible();

  // Pilih WhatsApp lagi lalu kosongkan seluruh isi Daftar Centang: textarea tetap terbuka
  fireEvent.click(tombolWa);
  const daftarInput = screen.getByLabelText("Daftar Centang");
  fireEvent.change(daftarInput, { target: { value: "" } });
  expect(screen.getByLabelText("Daftar Centang")).toBeVisible();
  expect(screen.getByLabelText("Daftar Centang")).toHaveValue("");
});

it("mendukung interaksi langsung dari depan kartu tanpa membuka rincian", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return { ok: true, json: async () => papan };
  });

  render(<Halaman />);
  await screen.findByText("Cetak Banner");

  const ambilPayload = () =>
    tiruan.mock.calls
      .filter(([, init]) => init?.method === "POST")
      .map(([, init]) => JSON.parse(String(init?.body ?? "{}")));

  // 1. Centang butir daftar langsung di kartu
  const cekPotong = screen.getByRole("checkbox", { name: "Potong" });
  fireEvent.click(cekPotong);
  await waitFor(() =>
    expect(ambilPayload()).toContainEqual({
      aksi: "centang",
      id: "abc",
      indeks: 0,
      nilai: true,
    }),
  );
  await waitFor(() => expect(cekPotong).toBeEnabled());

  // 2. Pilih opsi pemungutan suara langsung di kartu
  const opsiPagi = screen.getByRole("button", { name: /Pagi/ });
  fireEvent.click(opsiPagi);
  await waitFor(() =>
    expect(ambilPayload()).toContainEqual({
      aksi: "pilih",
      id: "abc",
      indeks: 0,
    }),
  );
  await waitFor(() => expect(opsiPagi).toBeEnabled());

  // 3. Ubah status langsung lewat dropdown di kartu
  const pilihStatus = screen.getByLabelText("Ubah status Cetak Banner");
  fireEvent.change(pilihStatus, { target: { value: "Menunggu" } });
  await waitFor(() =>
    expect(ambilPayload()).toContainEqual({
      aksi: "atur",
      id: "abc",
      status: "Menunggu",
    }),
  );
  await waitFor(() => expect(pilihStatus).toBeEnabled());

  // 4. Klik "Ambil & Kerjakan" menambah andi ke tugas dan mengubah status ke Dikerjakan
  const tombolAmbil = screen.getByRole("button", { name: "Ambil & Kerjakan" });
  fireEvent.click(tombolAmbil);
  await waitFor(() =>
    expect(ambilPayload()).toContainEqual({
      aksi: "atur",
      id: "abc",
      tugas: ["andi"],
      status: "Dikerjakan",
    }),
  );
  await waitFor(() => expect(tombolAmbil).toBeEnabled());

  // 5. Klik "+ Oper" lalu pilih "Siti Rahma" mengirim tugas: ["siti"]
  const tombolOper = screen.getByRole("button", { name: "+ Oper" });
  fireEvent.click(tombolOper);
  const pilihSiti = await screen.findByRole("checkbox", { name: "Siti Rahma" });
  fireEvent.click(pilihSiti);
  await waitFor(() =>
    expect(ambilPayload()).toContainEqual({
      aksi: "atur",
      id: "abc",
      tugas: ["siti"],
    }),
  );
});

it("menampilkan lencana saluran, prioritas, dan info kontak di kartu serta tidak menampilkan jejak aktivitas di rincian", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValue({
    ok: true,
    json: async () => ({
      ...papan,
      kiriman: [
        {
          ...papan.kiriman[0],
          saluran: "whatsapp",
          prioritas: "mendesak",
          kontakNama: "Bu Sari",
          kontakInfo: "0812-3456-7890",
        },
      ],
    }),
  });

  render(<Halaman />);
  const kartu = (await screen.findByText("Cetak Banner")).closest("article");
  expect(kartu).not.toBeNull();
  expect(within(kartu!).getByText("WhatsApp")).toBeVisible();
  expect(within(kartu!).getByText("Mendesak")).toBeVisible();
  expect(within(kartu!).getByText("Bu Sari")).toBeVisible();
  expect(within(kartu!).getByText("0812-3456-7890")).toBeVisible();
  expect(
    within(kartu!).getByRole("button", { name: "Salin info kontak" }),
  ).toBeVisible();

  // Buka Rincian: pastikan Jejak Aktivitas tidak ditampilkan
  fireEvent.click(screen.getByText("Cetak Banner"));
  expect(await screen.findByLabelText("Prioritas tugas")).toBeVisible();
  expect(screen.queryByText(/Jejak Aktivitas/i)).toBeNull();
});

it("memungkinkan memilih penerima tugas langsung saat buat postingan dan langsung muncul di filter Tugas Saya", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true, id: "baru-tugas" }) };
    }
    return {
      ok: true,
      json: async () => ({
        ...papan,
        kiriman: [
          {
            ...papan.kiriman[0],
            id: "untuk-andi",
            judul: "Desain Brosur Promo",
            status: "Belum Dimulai",
            tugas: ["andi"],
          },
          {
            ...papan.kiriman[0],
            id: "untuk-siti",
            judul: "Cek Stok Tinta",
            status: "Belum Dimulai",
            tugas: ["siti"],
          },
        ],
      }),
    };
  });

  render(<Halaman />);
  await screen.findByText("Desain Brosur Promo");

  // Filter Tugas Saya langsung menampilkan tugas yang ditujukan ke akun aktif tanpa harus ambil kerjaan.
  fireEvent.click(screen.getByRole("button", { name: "Tugas Saya" }));
  expect(screen.getByText("Desain Brosur Promo")).toBeInTheDocument();
  expect(screen.queryByText("Cek Stok Tinta")).toBeNull();
  expect(
    screen.queryByRole("button", { name: "Ambil & Kerjakan" }),
  ).toBeNull();
  expect(
    screen.getByRole("button", { name: "Mulai Kerjakan" }),
  ).toBeVisible();

  // Saat buat postingan, pemilih "Ditujukan untuk" langsung terbuka tanpa perlu klik <details>.
  fireEvent.click(screen.getByRole("button", { name: "Buat Postingan" }));
  const bagianTujuan = screen.getByRole("region", { name: "Ditujukan untuk" });
  const cekSiti = within(bagianTujuan).getByRole("checkbox", {
    name: "Siti Rahma",
  });
  expect(cekSiti).toBeVisible();
  fireEvent.click(cekSiti);
  fireEvent.change(screen.getByLabelText("Judul"), {
    target: { value: "Cetak X-Banner Toko" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Terbitkan" }));

  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(
        ([, init]) =>
          init?.method === "POST" &&
          String(init?.body ?? "").includes('"tugas":["siti"]'),
      ),
    ).toBe(true),
  );
});

it("menyediakan tombol Versi Baru langsung pada kartu lampiran untuk unggah revisi bernama berbeda beserta catatan", async () => {
  const sidik1 = "a".repeat(64);
  const sidik2 = "b".repeat(64);
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === "/api/senin/lampiran" && init?.method === "POST") {
      return {
        ok: true,
        json: async () => ({
          id: "22222222-2222-4222-8222-222222222222",
          nama: "brief-revisi.txt",
          jenis: "text/plain",
          ukuran: 180,
          sidik: sidik2,
        }),
      };
    }
    if (url.startsWith("/api/senin/lampiran?")) {
      const bytes = Uint8Array.from("Isi brief v1", (ch) => ch.charCodeAt(0));
      return { ok: true, arrayBuffer: async () => bytes.buffer };
    }
    if (url === "/api/senin" && init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return {
      ok: true,
      json: async () => ({
        ...papan,
        kiriman: [
          {
            ...papan.kiriman[0],
            lampiran: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                nama: "brief.txt",
                jenis: "text/plain",
                ukuran: 120,
                sidik: sidik1,
              },
            ],
            riwayatLampiran: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                nama: "brief.txt",
                jenis: "text/plain",
                ukuran: 120,
                sidik: sidik1,
                oleh: "siti",
                waktu: "2026-12-30T01:00:00.000Z",
                sumber: "postingan",
              },
            ],
          },
        ],
      }),
    };
  });

  render(<Halaman />);
  fireEvent.click(await screen.findByText("Cetak Banner"));

  // Versi awal pun menampilkan lencana v1 dan tombol Versi Baru.
  expect(await screen.findByText("v1")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Versi Baru" }));

  const inputBerkas = screen.getByLabelText(
    "Pilih berkas versi baru untuk brief.txt",
  );
  fireEvent.change(inputBerkas, {
    target: {
      files: [
        new File(["isi brief revisi"], "brief-revisi.txt", {
          type: "text/plain",
        }),
      ],
    },
  });
  expect(await screen.findByText("Akan menjadi v2")).toBeVisible();

  fireEvent.change(screen.getByLabelText("Catatan versi untuk brief.txt"), {
    target: { value: "Revisi typo judul" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Simpan v2" }));

  await waitFor(() =>
    expect(
      tiruan.mock.calls.some(
        ([u, init]) =>
          String(u) === "/api/senin" &&
          init?.method === "POST" &&
          String(init?.body ?? "").includes('"aksi":"versi_lampiran"'),
      ),
    ).toBe(true),
  );
  const kirimVersi = tiruan.mock.calls.find(
    ([u, init]) =>
      String(u) === "/api/senin" &&
      init?.method === "POST" &&
      String(init?.body ?? "").includes('"aksi":"versi_lampiran"'),
  );
  expect(JSON.parse(String(kirimVersi?.[1]?.body ?? "{}"))).toMatchObject({
    aksi: "versi_lampiran",
    id: "abc",
    grupVersi: "brief.txt",
    catatan: "Revisi typo judul",
    lampiran: {
      id: "22222222-2222-4222-8222-222222222222",
      nama: "brief-revisi.txt",
    },
  });
});

it("mengeluarkan akun nonaktif dari tugas saat menekan Ambil & Kerjakan di depan kartu", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockImplementation(async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === "POST") {
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return {
      ok: true,
      json: async () => ({
        ...papan,
        kiriman: [{ ...papan.kiriman[0], tugas: ["keluar"] }],
      }),
    };
  });

  render(<Halaman />);
  const tombolAmbil = await screen.findByRole("button", {
    name: "Ambil & Kerjakan",
  });
  fireEvent.click(tombolAmbil);

  await waitFor(() =>
    expect(
      tiruan.mock.calls
        .filter(([, init]) => init?.method === "POST")
        .map(([, init]) => JSON.parse(String(init?.body ?? "{}"))),
    ).toContainEqual({
      aksi: "atur",
      id: "abc",
      tugas: ["andi"],
      status: "Dikerjakan",
    }),
  );
});

it("menampilkan mode bawaan Papan Kanban 4 kolom dan mendukung perpindahan ke Kartu dan Daftar", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValue({
    ok: true,
    json: async () => ({
      ...papan,
      kiriman: [
        {
          ...papan.kiriman[0],
          id: "k1",
          judul: "Spanduk Warung",
          status: "Belum Dimulai",
          semat: false,
        },
        {
          ...papan.kiriman[0],
          id: "k1-pin",
          judul: "Pengumuman Penting",
          status: "Belum Dimulai",
          semat: true,
        },
        {
          ...papan.kiriman[0],
          id: "k2",
          judul: "Kartu Nama",
          status: "Dikerjakan",
          tugas: ["andi"],
          semat: false,
        },
        {
          ...papan.kiriman[0],
          id: "k4",
          judul: "Brosur Promo",
          status: "Selesai",
          tugas: ["andi"],
          semat: false,
        },
      ],
    }),
  });

  render(<Halaman />);

  const grupTampilan = await screen.findByRole("group", {
    name: "Pilih tampilan papan",
  });
  expect(
    within(grupTampilan).getByRole("button", { name: "Papan" }),
  ).toHaveAttribute("aria-pressed", "true");

  const kolomBelum = screen.getByRole("region", {
    name: "Kolom Belum Dimulai",
  });
  const kolomKerja = screen.getByRole("region", { name: "Kolom Dikerjakan" });
  const kolomTunggu = screen.getByRole("region", { name: "Kolom Menunggu" });
  const kolomSelesai = screen.getByRole("region", { name: "Kolom Selesai" });

  expect(within(kolomBelum).getByText("Spanduk Warung")).toBeInTheDocument();
  expect(within(kolomKerja).getByText("Kartu Nama")).toBeInTheDocument();
  expect(within(kolomTunggu).getByText("Belum ada tugas")).toBeInTheDocument();
  expect(within(kolomSelesai).getByText("Brosur Promo")).toBeInTheDocument();

  // Kartu disematkan berada di urutan teratas dalam kolomnya
  const artikelBelum = within(kolomBelum).getAllByRole("article");
  expect(artikelBelum[0]).toHaveTextContent("Pengumuman Penting");
  expect(artikelBelum[1]).toHaveTextContent("Spanduk Warung");

  // Tab status layar sempit tampil dan dapat dipilih
  const tabStatus = screen.getByRole("tablist", {
    name: "Pilih kolom status",
  });
  const tabDikerjakan = within(tabStatus).getByRole("tab", {
    name: /Dikerjakan \(1\)/,
  });
  fireEvent.click(tabDikerjakan);
  expect(tabDikerjakan).toHaveAttribute("aria-selected", "true");

  // Filter Selesai menampilkan tata letak datar tanpa 4 kolom Kanban kosong
  fireEvent.click(screen.getByRole("button", { name: "Selesai" }));
  expect(
    screen.queryByRole("region", { name: "Kolom Belum Dimulai" }),
  ).toBeNull();
  expect(screen.getByText("Brosur Promo")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Semua" }));

  // Pindah ke tampilan Kartu
  const tombolKartu = within(grupTampilan).getByRole("button", {
    name: "Kartu",
  });
  fireEvent.click(tombolKartu);
  expect(tombolKartu).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.queryByRole("region", { name: "Kolom Belum Dimulai" }),
  ).toBeNull();
  expect(
    screen.getByRole("heading", { name: /^Pin/ }),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", { name: /Postingan Terbaru/ }),
  ).toBeVisible();
  expect(screen.getByText("Spanduk Warung")).toBeVisible();

  // Pindah ke tampilan Daftar
  const tombolDaftar = within(grupTampilan).getByRole("button", {
    name: "Daftar",
  });
  fireEvent.click(tombolDaftar);
  expect(tombolDaftar).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.queryByRole("region", { name: "Kolom Belum Dimulai" }),
  ).toBeNull();
  expect(screen.getByText("Brosur Promo")).toBeVisible();
});

it("menyaring postingan berdasarkan saluran, chip Belum Diambil, chip Mendesak, serta pencarian kontak", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValue({
    ok: true,
    json: async () => ({
      ...papan,
      kiriman: [
        {
          ...papan.kiriman[0],
          id: "k-wa",
          judul: "Order WA Bu Sari",
          status: "Belum Dimulai",
          saluran: "whatsapp",
          prioritas: "mendesak",
          tugas: [],
          kontakNama: "Bu Sari",
          kontakInfo: "0812-3456-7890",
        },
        {
          ...papan.kiriman[0],
          id: "k-mail",
          judul: "Order Email Pak Budi",
          status: "Dikerjakan",
          saluran: "email",
          prioritas: "segera",
          tugas: ["andi"],
          kontakNama: "Pak Budi",
          kontakInfo: "budi@contoh.id",
        },
        {
          ...papan.kiriman[0],
          id: "k-int",
          judul: "Catatan Stok Kertas",
          status: "Selesai",
          saluran: "internal",
          prioritas: "normal",
          tugas: [],
          kontakNama: "",
          kontakInfo: "",
        },
      ],
    }),
  });

  render(<Halaman />);
  await screen.findByText("Order WA Bu Sari");

  // Filter saluran WhatsApp
  const pilihSaluran = screen.getByLabelText("Saring saluran");
  fireEvent.change(pilihSaluran, { target: { value: "whatsapp" } });
  expect(screen.getByText("Order WA Bu Sari")).toBeInTheDocument();
  expect(screen.queryByText("Order Email Pak Budi")).toBeNull();
  expect(screen.queryByText("Catatan Stok Kertas")).toBeNull();

  // Reset saluran ke Semua Saluran
  fireEvent.change(pilihSaluran, { target: { value: "" } });
  expect(screen.getByText("Order Email Pak Budi")).toBeInTheDocument();

  // Filter chip Belum Diambil (tugas kosong dan belum Selesai)
  fireEvent.click(screen.getByRole("button", { name: "Belum Diambil" }));
  expect(screen.getByText("Order WA Bu Sari")).toBeInTheDocument();
  expect(screen.queryByText("Order Email Pak Budi")).toBeNull();
  expect(screen.queryByText("Catatan Stok Kertas")).toBeNull();

  // Filter chip Mendesak (prioritas mendesak atau segera)
  fireEvent.click(screen.getByRole("button", { name: "Mendesak" }));
  expect(screen.getByText("Order WA Bu Sari")).toBeInTheDocument();
  expect(screen.getByText("Order Email Pak Budi")).toBeInTheDocument();
  expect(screen.queryByText("Catatan Stok Kertas")).toBeNull();

  // Kembali ke Semua lalu cari berdasarkan nama & info kontak pelanggan
  fireEvent.click(screen.getByRole("button", { name: "Semua" }));
  const kotakCari = screen.getByPlaceholderText(
    "Cari judul, isi, pelanggan, atau kontak…",
  );
  fireEvent.change(kotakCari, { target: { value: "budi@contoh.id" } });
  expect(screen.getByText("Order Email Pak Budi")).toBeInTheDocument();
  expect(screen.queryByText("Order WA Bu Sari")).toBeNull();

  fireEvent.change(kotakCari, { target: { value: "Bu Sari" } });
  expect(screen.getByText("Order WA Bu Sari")).toBeInTheDocument();
  expect(screen.queryByText("Order Email Pak Budi")).toBeNull();
});

it("tidak menampilkan bilah ringkasan beban kerja Siapa Pegang Apa di halaman papan", async () => {
  render(<Halaman />);
  await screen.findByText("Cetak Banner");
  expect(screen.queryByText(/Siapa Pegang Apa/i)).toBeNull();
});

it("menampilkan papan dalam mode hanya-baca untuk akun demo tanpa mengirim aksi POST", async () => {
  const tiruan = global.fetch as jest.Mock;
  tiruan.mockResolvedValue({
    ok: true,
    json: async () => ({
      ...papan,
      admin: false,
      hanyaBaca: true,
      kiriman: [
        {
          ...papan.kiriman[0],
          baru: true,
          daftar: ["Cek desain", "Cetak bahan"],
        },
      ],
    }),
  });

  render(<Halaman />);
  await screen.findByText("Cetak Banner");

  expect(screen.queryByRole("button", { name: /Buat Postingan/i })).toBeNull();
  expect(screen.queryByRole("button", { name: /Buat Ruang/i })).toBeNull();
  expect(screen.queryByRole("button", { name: /Ambil & Kerjakan/i })).toBeNull();

  // Klik judul kartu membuka Rincian tanpa mengirim POST aksi baca dan tanpa tombol Kirim Komentar.
  fireEvent.click(screen.getByRole("button", { name: "Cetak Banner" }));
  expect(await screen.findByText("Detail Postingan")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Kirim Komentar" })).toBeNull();
  expect(
    tiruan.mock.calls.some(([, init]) => init?.method === "POST"),
  ).toBe(false);
});
