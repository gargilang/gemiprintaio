import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import HalamanVendor from "../page";
import { useCachedData } from "@/lib/use-cached-data";
import { createVendorAction, updateVendorAction, deleteVendorAction } from "../actions";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/lib/client-session", () => ({
  getCachedSessionUser: () => ({ uid: "uji" }),
  fetchSessionUser: async () => ({ uid: "uji" }),
}));
jest.mock("@/components/ToastNotifikasi", () => () => null);
jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  createVendorAction: jest.fn(),
  updateVendorAction: jest.fn(),
  deleteVendorAction: jest.fn(),
}));

const vendor = {
  id: "1", nama_perusahaan: "PT Sinar", telepon: "081234", kontak_person: "Santi",
  email: "sinar@contoh.id", ketentuan_bayar: "Tempo 14 hari", aktif_status: 1,
};
const muatUlang = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useCachedData as jest.Mock).mockReturnValue({
    data: [
      vendor,
      { ...vendor, id: "2", nama_perusahaan: "CV Tinta", kontak_person: null, email: "", aktif_status: 0, tipe_vendor: "SUBKONTRAKTOR" },
    ],
    mutate: muatUlang,
  });
});

it("mengurutkan vendor dan mempertahankan informasi kontak dan pembayaran", () => {
  render(<HalamanVendor />);
  const baris = screen.getAllByRole("row");
  expect(baris[1]).toHaveTextContent("CV Tinta");
  expect(baris[2]).toHaveTextContent(vendor.email);
  expect(baris[2]).toHaveTextContent(vendor.telepon);
  expect(baris[2]).toHaveTextContent(vendor.ketentuan_bayar);
  fireEvent.click(screen.getByRole("button", { name: "Nama Vendor" }));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("PT Sinar");
});

it("menyesuaikan jumlah per status dengan kontak dan tipe vendor", () => {
  render(<HalamanVendor />);
  const filter = within(screen.getByRole("group", { name: "Filter vendor" }));
  expect(filter.getByText("Semua")).toHaveTextContent("2");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: " SANTI " } });
  expect(filter.getByText("Aktif")).toHaveTextContent("1");
  expect(filter.getByText("Nonaktif")).toHaveTextContent("0");
  fireEvent.click(filter.getByText("Nonaktif"));
  expect(screen.getByText("Tidak ada vendor yang sesuai")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "SUBKONTRAKTOR" } });
  expect(filter.getByText("Semua")).toHaveTextContent("1");
  expect(screen.getByText("CV Tinta")).toBeVisible();
});

it("memuat ulang setelah menambah vendor dan mengubah status", async () => {
  render(<HalamanVendor />);
  fireEvent.click(screen.getByRole("button", { name: "Tambah Vendor" }));
  fireEvent.change(screen.getByLabelText(/Nama Perusahaan/), { target: { value: "CV Bintang" } });
  fireEvent.click(screen.getByRole("button", { name: /Keduanya/ }));
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  await waitFor(() => expect(muatUlang).toHaveBeenCalledTimes(1));
  expect(createVendorAction).toHaveBeenCalledWith(expect.objectContaining({ nama_perusahaan: "CV Bintang", tipe_vendor: "KEDUANYA" }));
  fireEvent.click(screen.getByRole("button", { name: "Ubah PT Sinar" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  await waitFor(() => expect(muatUlang).toHaveBeenCalledTimes(2));
  expect(updateVendorAction).toHaveBeenCalledWith("1", expect.objectContaining({ aktif_status: 0 }));
});

it("meminta konfirmasi sebelum menghapus vendor", async () => {
  render(<HalamanVendor />);
  fireEvent.click(screen.getByRole("button", { name: "Hapus PT Sinar" }));
  expect(deleteVendorAction).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Ya, Hapus/ }));
  await waitFor(() => expect(deleteVendorAction).toHaveBeenCalledWith("1"));
});
