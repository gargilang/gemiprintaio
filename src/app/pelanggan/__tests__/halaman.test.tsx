import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import HalamanPelanggan from "../page";
import { useCachedData } from "@/lib/use-cached-data";
import { createPelangganAction, updatePelangganAction, deletePelangganAction } from "../actions";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/lib/client-session", () => ({
  fetchSessionUser: async () => ({ uid: "uji" }),
}));
jest.mock("@/components/ToastNotifikasi", () => () => null);
jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  createPelangganAction: jest.fn(),
  updatePelangganAction: jest.fn(),
  deletePelangganAction: jest.fn(),
}));

const pelanggan = {
  id: "1", nama: "Ayu", nama_perusahaan: "PT Sinar", telepon: "081234",
  email: "ayu@contoh.id", alamat: "Solo", member_status: 1,
};
const muatUlang = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useCachedData as jest.Mock).mockReturnValue({
    data: [pelanggan, { ...pelanggan, id: "2", nama: "Budi", nama_perusahaan: null, member_status: 0 }],
    mutate: muatUlang,
  });
});

it("menghitung status sesuai pencarian dan mengurutkan nama", () => {
  render(<HalamanPelanggan />);
  const filter = within(screen.getByRole("group", { name: "Filter pelanggan" }));
  expect(filter.getByText("Semua")).toHaveTextContent("2");
  fireEvent.click(screen.getByRole("button", { name: "Nama Pelanggan" }));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Budi");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: " SINAR " } });
  expect(filter.getByText("Member")).toHaveTextContent("1");
  expect(filter.getByText("Reguler")).toHaveTextContent("0");
  fireEvent.click(filter.getByText("Reguler"));
  expect(screen.getByText("Tidak ada pelanggan yang sesuai")).toBeVisible();
  fireEvent.click(filter.getByText("Semua"));
  expect(screen.getByText("Ayu")).toBeVisible();
});

it("menjangkau baris terakhir saat menggulir dan kembali ke awal saat mencari", () => {
  (useCachedData as jest.Mock).mockReturnValue({
    data: Array.from({ length: 101 }, (_, i) => ({ ...pelanggan, id: String(i), nama: "Nama " + String(i).padStart(3,"0") })),
  });
  render(<HalamanPelanggan />);
  const wadah = screen.getByRole("table").parentElement!;
  expect(screen.queryByText("Nama 100")).toBeNull();
  fireEvent.scroll(wadah, { target: { scrollTop: 500 } });
  expect(screen.getByText("Nama 100")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "081234" } });
  expect(wadah.scrollTop).toBe(0);
  expect(screen.queryByText("Nama 100")).toBeNull();
});

it("memuat ulang daftar setelah menambah dan mengubah pelanggan", async () => {
  render(<HalamanPelanggan />);
  fireEvent.click(screen.getByRole("button", { name: "Tambah Pelanggan" }));
  fireEvent.change(screen.getByLabelText(/Nama Lengkap/), { target: { value: "Cici" } });
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  await waitFor(() => expect(muatUlang).toHaveBeenCalledTimes(1));
  expect(createPelangganAction).toHaveBeenCalledWith(expect.objectContaining({ nama: "Cici" }));
  fireEvent.click(screen.getByRole("button", { name: "Ubah Ayu" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  await waitFor(() => expect(muatUlang).toHaveBeenCalledTimes(2));
  expect(updatePelangganAction).toHaveBeenCalledWith("1", expect.objectContaining({ member_status: 0 }));
});

it("meminta konfirmasi sebelum menghapus pelanggan", async () => {
  render(<HalamanPelanggan />);
  fireEvent.click(screen.getByRole("button", { name: "Hapus Ayu" }));
  expect(deletePelangganAction).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Ya, Hapus/ }));
  await waitFor(() => expect(deletePelangganAction).toHaveBeenCalledWith("1"));
});
