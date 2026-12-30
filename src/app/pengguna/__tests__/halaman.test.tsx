/** @jest-environment jsdom */
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import UsersPage from "../page";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/pengguna",
}));

const mockFetchSessionUser = jest.fn();
const mockGetCachedSessionUser = jest.fn();
jest.mock("@/lib/client-session", () => ({
  fetchSessionUser: () => mockFetchSessionUser(),
  getCachedSessionUser: () => mockGetCachedSessionUser(),
}));

const mockGetUsers = jest.fn();
const mockUpdateUser = jest.fn();
const mockDeleteUser = jest.fn();
const mockCreateUser = jest.fn();
const mockChangePassword = jest.fn();

jest.mock("../actions", () => ({
  getUsersAction: () => mockGetUsers(),
  updateUserAction: (...args: unknown[]) => mockUpdateUser(...args),
  deleteUserAction: (...args: unknown[]) => mockDeleteUser(...args),
  createUserAction: (...args: unknown[]) => mockCreateUser(...args),
  changePasswordAction: (...args: unknown[]) => mockChangePassword(...args),
}));

jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: (key: string | null, fetcher: () => Promise<unknown>) => {
    const [state, setState] = React.useState<{
      data: unknown;
      isLoading: boolean;
      error: unknown;
    }>({ data: undefined, isLoading: Boolean(key), error: undefined });

    const load = React.useCallback(async () => {
      if (!key) return;
      try {
        const res = await fetcher();
        setState({ data: res, isLoading: false, error: undefined });
      } catch (err) {
        setState({ data: undefined, isLoading: false, error: err });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    React.useEffect(() => {
      void load();
    }, [load]);

    return {
      ...state,
      mutate: async () => {
        await load();
      },
    };
  },
}));

const USERS_FIXTURE = [
  {
    id: "u-admin",
    nama_pengguna: "aldo",
    nama_lengkap: "Aldo Rachman",
    email: "aldo@example.com",
    role: "admin",
    aktif_status: 1,
  },
  {
    id: "u-staff",
    nama_pengguna: "sinta",
    nama_lengkap: "Sinta Prameswari",
    email: "sinta@example.com",
    role: "operator",
    aktif_status: 0,
  },
];

describe("Halaman Manajemen Pengguna", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCachedSessionUser.mockReturnValue(USERS_FIXTURE[0]);
    mockFetchSessionUser.mockResolvedValue(USERS_FIXTURE[0]);
    mockGetUsers.mockResolvedValue(USERS_FIXTURE);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        kredensial: [
          {
            id: "cred-1",
            pemilik_id: "u-admin",
            nama_layanan: "Google Workspace",
            nama_pengguna_akun: "admin@example.com",
            catatan: "Akun utama",
            privat_status: true,
            dapat_melihat_password: true,
          },
        ],
      }),
    }) as jest.Mock;
  });

  it("menandai akun sendiri dan menyembunyikan aksi hapus/nonaktifkan pada akun sendiri", async () => {
    render(<UsersPage />);

    expect(await screen.findByText("Aldo Rachman")).toBeInTheDocument();
    expect(screen.getByText("Akun Kamu")).toBeInTheDocument();

    // Untuk akun sendiri hanya 1 aksi (Ubah Pengguna) -> MenuAksi merender tombol langsung tanpa Hapus/Nonaktifkan
    expect(
      screen.getByRole("button", { name: "Ubah Pengguna" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Aksi untuk Aldo Rachman" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Hapus Pengguna")).not.toBeInTheDocument();
    expect(screen.queryByText("Nonaktifkan Akun")).not.toBeInTheDocument();

    // Buka menu aksi untuk pengguna lain -> ada Aktifkan & Hapus
    fireEvent.click(
      screen.getByRole("button", { name: "Aksi untuk Sinta Prameswari" }),
    );
    expect(screen.getByText("Aktifkan Akun")).toBeInTheDocument();
    expect(screen.getByText("Hapus Pengguna")).toBeInTheDocument();
  });

  it("memfilter daftar pengguna dan menampilkan tab Pengelola Kata Sandi", async () => {
    render(<UsersPage />);

    expect(await screen.findByText("Aldo Rachman")).toBeInTheDocument();

    // Filter status Nonaktif
    fireEvent.click(screen.getByRole("button", { name: /Nonaktif 1/i }));
    expect(screen.queryByText("Aldo Rachman")).not.toBeInTheDocument();
    expect(screen.getByText("Sinta Prameswari")).toBeInTheDocument();

    // Pindah ke tab Pengelola Kata Sandi
    fireEvent.click(
      screen.getByRole("tab", { name: /Pengelola Kata Sandi/i }),
    );
    expect(await screen.findByText("Google Workspace")).toBeInTheDocument();
    expect(screen.getByText("••••••••")).toBeInTheDocument();
  });

  it("membatasi akun demo hanya lihat tanpa tombol Tambah Pengguna", async () => {
    const demoUser = {
      id: "u-demo",
      nama_pengguna: "demo",
      nama_lengkap: "Akun Demo",
      email: "demo@example.com",
      role: "demo",
      aktif_status: 1,
    };
    mockGetCachedSessionUser.mockReturnValue(demoUser);
    mockFetchSessionUser.mockResolvedValue(demoUser);

    render(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText("Aldo Rachman")).toBeInTheDocument();
    });
    expect(
      screen.queryByRole("button", { name: /Tambah Pengguna/i }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText("Hanya lihat").length).toBeGreaterThan(0);
  });

  it("mengizinkan peran selain admin melihat akun sendiri di Kelola Pengguna untuk ubah nama dan sandi", async () => {
    const operatorUser = {
      id: "u-op",
      nama_pengguna: "budi",
      nama_lengkap: "Budi Operator",
      email: "budi@example.com",
      role: "operator" as const,
      aktif_status: 1,
    };
    mockGetCachedSessionUser.mockReturnValue(operatorUser);
    mockFetchSessionUser.mockResolvedValue(operatorUser);
    mockGetUsers.mockResolvedValue([operatorUser]);
    mockUpdateUser.mockResolvedValue(undefined);
    mockChangePassword.mockResolvedValue(undefined);

    render(<UsersPage />);

    expect(await screen.findByText("Budi Operator")).toBeInTheDocument();
    expect(screen.getByText("Akun Kamu")).toBeInTheDocument();
    expect(screen.queryByText("Aldo Rachman")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Tambah Pengguna/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /Kelola Pengguna/i }),
    ).toHaveAttribute("aria-selected", "true");

    // Buka modal ubah akun sendiri: tidak ada pilihan Peran atau status aktif
    fireEvent.click(screen.getByRole("button", { name: "Ubah Akun" }));
    expect(await screen.findByText("Ubah Akun Saya")).toBeInTheDocument();
    expect(screen.queryByLabelText("Peran")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Pengguna Aktif/i)).not.toBeInTheDocument();

    // Ubah nama lengkap & kata sandi
    fireEvent.change(screen.getByLabelText(/Nama Lengkap/i), {
      target: { value: "Budi Santoso" },
    });
    fireEvent.change(screen.getByLabelText(/^Kata Sandi/i), {
      target: { value: "sandibaru123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith("u-op", {
        email: "budi@example.com",
        nama_lengkap: "Budi Santoso",
      });
      expect(mockChangePassword).toHaveBeenCalledWith(
        "u-op",
        "",
        "sandibaru123",
      );
    });
  });
});
