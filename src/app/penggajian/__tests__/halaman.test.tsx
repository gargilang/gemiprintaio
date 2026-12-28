import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PenggajianPage from "../page";
import { urutkanKaryawanAction, hapusKaryawanAction } from "../actions";

const mockDaftar = [
  {
    actor_id: "1",
    nama: "Zaki",
    role_label: "Kasir",
    is_active: 1,
    profit_share_percent: 5,
  },
  { actor_id: "2", nama: "Ayu", role_label: "Desainer", is_active: 1 },
  { actor_id: "3", nama: "Rina", role_label: "Kasir", is_active: 0 },
  {
    actor_id: "4",
    nama: "Budi",
    role_label: "Pemilik",
    role_group: "owner",
    is_active: 1,
  },
].map((k) => ({ tipe_komponen: ["GAJI_POKOK"], saldo_pinjaman: 50000, ...k }));

jest.mock("@/lib/use-cached-data", () => ({
  useInvalidate: () => jest.fn(),
  useCachedData: (kunci: string) => ({
    data: kunci.includes("metrik")
      ? { kas: 200000 }
      : mockDaftar.filter((k) => kunci.endsWith(":all") || k.is_active),
    refresh: jest.fn(),
  }),
}));
jest.mock("../actions", () => ({
  urutkanKaryawanAction: jest.fn(),
  hapusKaryawanAction: jest.fn(),
}));
jest.mock("@/components/ToastNotifikasi", () => () => null);
jest.mock("../ModalBagiHasil", () => () => null);
jest.mock("../ModalKomponenKompensasi", () => () => null);
jest.mock(
  "../ModalPinjamanKaryawan",
  () =>
    function Pinjaman({ actor }: { actor: { nama: string } }) {
      return <div>Pinjaman {actor.nama}</div>;
    },
);
jest.mock(
  "../ModalProsesGaji",
  () =>
    function Proses() {
      return <div>Proses terbuka</div>;
    },
);
jest.mock(
  "../ModalTambahKaryawan",
  () =>
    function Formulir() {
      return <div>Formulir terbuka</div>;
    },
);

function klik(nama: string) {
  fireEvent.click(screen.getByRole("button", { name: nama }));
}

it("menggabungkan nama, jabatan dan status tanpa menyertakan pemilik", () => {
  render(<PenggajianPage />);
  expect(screen.queryByText("Rina")).toBeNull();
  fireEvent.click(screen.getByLabelText("Tampilkan nonaktif"));
  expect(screen.queryByText("Budi")).toBeNull();
  expect(screen.getByText("Rina")).toBeVisible();
  fireEvent.change(screen.getByRole("combobox", { name: "Jabatan" }), {
    target: { value: "Kasir" },
  });
  expect(screen.queryByText("Ayu")).toBeNull();
  fireEvent.click(screen.getByLabelText("Tampilkan nonaktif"));
  expect(screen.getByRole("combobox")).toHaveValue("Kasir");
  fireEvent.click(screen.getByLabelText("Tampilkan nonaktif"));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: " RIN " },
  });
  expect(screen.getByText("Rina")).toBeVisible();
  expect(screen.queryByText("Zaki")).toBeNull();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Ayu" } });
  expect(screen.getByText("Tidak ada karyawan yang sesuai")).toBeVisible();
});

it("memisahkan urutan tampilan sementara dari urutan yang disimpan", async () => {
  render(<PenggajianPage />);
  klik("Nama");
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Ayu");
  klik("Aksi untuk Ayu");
  expect(screen.queryByText("Turunkan urutan")).toBeNull();
  fireEvent.keyDown(document, { key: "Escape" });
  klik("Nama");
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Zaki");
  klik("Nama");
  klik("Aksi untuk Ayu");
  fireEvent.click(screen.getByText("Naikkan urutan"));
  await waitFor(() =>
    expect(urutkanKaryawanAction).toHaveBeenCalledWith(["2", "1"]),
  );
});

it("menjaga akses penggajian, kasbon, bagi hasil dan kompensasi", () => {
  render(<PenggajianPage />);
  klik("Tambah Karyawan");
  expect(screen.getByText("Formulir terbuka")).toBeVisible();
  klik("Proses Penggajian");
  expect(screen.getByText("Proses terbuka")).toBeVisible();
  klik("Aksi untuk Zaki");
  expect(screen.getByText("Bagi Hasil")).toBeVisible();
  expect(screen.getByText("Atur Kompensasi")).toBeVisible();
  fireEvent.click(screen.getByRole("menuitem", { name: "Kasbon" }));
  expect(screen.getByText("Pinjaman Zaki")).toBeVisible();
});

it("meminta konfirmasi sebelum menghapus", () => {
  render(<PenggajianPage />);
  klik("Aksi untuk Ayu");
  expect(screen.queryByText("Bagi Hasil")).toBeNull();
  fireEvent.click(screen.getByText("Hapus Permanen"));
  expect(screen.getByText("Hapus karyawan?")).toBeVisible();
  klik("Batal");
  expect(hapusKaryawanAction).not.toHaveBeenCalled();
});
