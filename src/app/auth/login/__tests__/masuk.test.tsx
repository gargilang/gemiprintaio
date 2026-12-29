import { fireEvent, render, screen } from "@testing-library/react";
import Masuk from "../page";

const mockTujuan = jest.fn();
const kirim = jest.fn();
const awal = global.fetch;
jest.mock("@/lib/client-session", () => ({ resetClientCacheForLogin: jest.fn() }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockTujuan }),
}));

beforeEach(() => {
  global.fetch = kirim;
  kirim.mockReset();
  mockTujuan.mockReset();
});
afterEach(() => {
  global.fetch = awal;
});
function isi(label: string, nilai: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value: nilai } });
}
function tombol(name: string) {
  return screen.getByRole("button", { name });
}
function akun() {
  isi("Nama Pengguna", "kasir");
  isi("Kata Sandi", "contoh");
}
it("memperlihatkan sandi sesuai permintaan dan menahan pengiriman ganda sampai navigasi", async () => {
  render(<Masuk />);
  akun();
  const sandi = screen.getByLabelText("Kata Sandi");
  expect(sandi).toHaveAttribute("type", "password");
  fireEvent.click(tombol("Tampilkan kata sandi"));
  expect(sandi).toHaveAttribute("type", "text");
  fireEvent.click(tombol("Sembunyikan kata sandi"));
  kirim.mockResolvedValue({
    ok: true,
    json: async () => ({ success: true, user: { id: "1" } }),
  });
  const form = sandi.closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(kirim).toHaveBeenCalledTimes(1);
  expect(kirim).toHaveBeenCalledWith(
    "/api/auth/login",
    expect.objectContaining({
      credentials: "include",
      body: JSON.stringify({ username: "kasir", password: "contoh" }),
    }),
  );
  expect(
    await screen.findByRole("button", { name: /Memeriksa/ }),
  ).toBeDisabled();
  expect(mockTujuan).toHaveBeenCalledWith("/beranda");
});
it.each([
  [401, "Nama pengguna atau kata sandi salah"],
  [429, "Terlalu banyak percobaan"],
])("menampilkan galat %i dan membuka kembali tombol", async (status, pesan) => {
  render(<Masuk />);
  akun();
  kirim.mockResolvedValue({
    ok: false,
    status,
    json: async () => ({ error: "Kredensial salah" }),
  });
  fireEvent.click(tombol("Masuk"));
  expect(await screen.findByRole("alert")).toHaveTextContent(pesan);
  expect(tombol("Masuk")).toBeEnabled();
  expect(mockTujuan).not.toHaveBeenCalled();
});
it("mengirim pendaftaran tanpa surel, lalu menunggu persetujuan dan menyembunyikan sandi", async () => {
  render(<Masuk />);
  fireEvent.click(tombol("Daftar"));
  isi("Nama Lengkap", "Rini");
  akun();
  fireEvent.click(tombol("Tampilkan kata sandi"));
  kirim.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
  fireEvent.click(tombol("Daftar"));
  expect(await screen.findByRole("status")).toHaveTextContent(/administrator/);
  expect(kirim.mock.calls[0][0]).toBe("/api/auth/register");
  expect(JSON.parse(kirim.mock.calls[0][1].body)).toEqual({
    nama_pengguna: "kasir",
    nama_lengkap: "Rini",
    password: "contoh",
  });
  expect(screen.getByLabelText("Kata Sandi")).toHaveAttribute(
    "type",
    "password",
  );
  expect(screen.getByLabelText("Nama Pengguna")).toHaveValue("kasir");
  expect(mockTujuan).not.toHaveBeenCalled();
});
