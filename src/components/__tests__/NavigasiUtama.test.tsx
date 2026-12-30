import { fireEvent, render, screen, within } from "@testing-library/react";
import MainShell from "../MainShell";

const mockSesi = { nama_pengguna: "Sari", role: "admin", aktif_status: 1 };
let mockRute = "/pos";
jest.mock("next/navigation", () => {
  const router = { push: jest.fn(), replace: jest.fn() };
  return { useRouter: () => router, usePathname: () => mockRute };
});
jest.mock("@/lib/client-session", () => ({
  getCachedSessionUser: () => mockSesi,
  fetchSessionUser: async () => mockSesi,
}));
jest.mock("../ThemeProvider", () => ({
  useTheme: () => ({ effective: "light" }),
}));
jest.mock("@/hooks/useTauriWindowClose", () => ({
  useTauriWindowClose: jest.fn(),
}));
jest.mock("../StatusSinkronisasi", () => () => null);
jest.mock("../KalkulatorMengambang", () => () => null);
jest.mock("../PratinjauFakturMengambang", () => () => null);
jest.mock("@/lib/print-embed-client", () => ({}));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  mockSesi.role = "admin";
  mockRute = "/pos";
});

async function tampilkan() {
  render(<MainShell>Konten</MainShell>);
  return screen.findByRole("navigation");
}

it("menandai satu halaman aktif dan mempertahankan grup saat tampilan diciutkan", async () => {
  const navigasi = await tampilkan();
  const grup = screen.getByRole("button", { name: "Penjualan" });
  expect(grup).toHaveAttribute("aria-expanded", "true");
  expect(
    within(navigasi).getByRole("link", { current: "page" }),
  ).toHaveTextContent("POS / Kasir");
  fireEvent.click(grup);
  expect(
    screen.queryByText("POS / Kasir", { selector: "nav span" }),
  ).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ciutkan sidebar" }));
  expect(
    screen.getByRole("link", { current: "page", name: "POS / Kasir" }),
  ).toHaveAttribute("href", "/pos");
  fireEvent.click(screen.getByRole("button", { name: "Perluas sidebar" }));
  expect(screen.getByRole("button", { name: "Penjualan" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

it("menyaring grup dan tautan sesuai hak operator pada kedua tampilan", async () => {
  mockSesi.role = "operator";
  const navigasi = await tampilkan();
  expect(within(navigasi).queryByText("Administrasi")).toBeNull();
  expect(within(navigasi).queryByText("Piutang")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ciutkan sidebar" }));
  expect(screen.queryByRole("link", { name: "Piutang" })).toBeNull();
  expect(screen.getByRole("link", { name: "SPK" })).toHaveAttribute(
    "href",
    "/produksi/spk",
  );
});

it("membuka navigasi ponsel secara utuh lalu menutup dengan Escape tanpa mengubah pilihan desktop", async () => {
  localStorage.setItem("gemiprint_sidebar_collapsed", "1");
  mockRute = "/pengaturan/notifikasi";
  await tampilkan();
  fireEvent.click(screen.getByRole("button", { name: "Buka navigasi" }));
  const menu = screen.getByRole("dialog", { name: "Navigasi utama" });
  expect(within(menu).getByRole("link", { current: "page" })).toHaveTextContent(
    "Notifikasi",
  );
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(localStorage.getItem("gemiprint_sidebar_collapsed")).toBe("1");
});

it("menyimpan posisi gulir setelah sesi dimuat", async () => {
  const navigasi = await tampilkan();
  fireEvent.scroll(navigasi, { target: { scrollTop: 135 } });
  expect(sessionStorage.getItem("sidebarScroll")).toBe("135");
});

it("tetap dapat membuka menu jika peramban memblokir penyimpanan", async () => {
  const tolak = () => {
    throw new DOMException("Akses diblokir", "SecurityError");
  };
  const baca = jest
    .spyOn(Storage.prototype, "getItem")
    .mockImplementation(tolak);
  const simpan = jest
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(tolak);
  try {
    const navigasi = await tampilkan();
    fireEvent.scroll(navigasi, { target: { scrollTop: 135 } });
    expect(
      within(navigasi).getByRole("link", { current: "page" }),
    ).toHaveTextContent("POS / Kasir");
  } finally {
    baca.mockRestore();
    simpan.mockRestore();
  }
});

it("menampilkan nama akun tanpa peran pengguna", async () => {
  await tampilkan();
  expect(screen.getByText("Sari")).toBeVisible();
  expect(screen.queryByText(/^(· )?admin$/i)).toBeNull();
  expect(screen.queryByTitle(/· admin/i)).toBeNull();
});

it("meletakkan akun sebelum menu dan mengakhiri garis di halaman yang aktif", async () => {
  mockRute = "/penawaran";
  const menu = await tampilkan();
  expect(
    screen.getByText("Sari").compareDocumentPosition(menu) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  const baris = (name: string) =>
    within(menu).getByRole("link", { name }).parentElement;
  expect(
    baris("Penawaran")?.querySelector(".rounded-bl-lg"),
  ).toBeInTheDocument();
  expect(baris("Piutang")?.querySelector(".rounded-bl-lg")).toBeNull();
});

it("tidak mengulang judul halaman di bilah atas", async () => {
  await tampilkan();
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  expect(screen.getByRole("button", { name: "Buka kalkulator" })).toBeVisible();
});

it("menyembunyikan Keuangan dan Laporan untuk peran staff", async () => {
  mockSesi.role = "staff";
  const navigasi = await tampilkan();
  fireEvent.click(within(navigasi).getByRole("button", { name: "Administrasi" }));
  expect(within(navigasi).queryByRole("link", { name: "Keuangan" })).toBeNull();
  expect(within(navigasi).queryByRole("link", { name: "Laporan" })).toBeNull();
  expect(within(navigasi).getByRole("link", { name: "Karyawan" })).toBeVisible();
});
