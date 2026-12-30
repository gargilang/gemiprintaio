import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    { id: "andi", nama: "Andi" },
    { id: "siti", nama: "Siti" },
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
  expect(screen.queryByRole("checkbox", { name: "Siti" })).toBeNull();
  fireEvent.click(screen.getByRole("checkbox", { name: "Ruang privat" }));
  expect(screen.getByRole("checkbox", { name: "Siti" })).toBeEnabled();
  expect(screen.queryByRole("checkbox", { name: "Andi" })).toBeNull();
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
