import { fireEvent, render, screen } from "@testing-library/react";
import BarisPelanggan from "../BarisPelanggan";

const pelanggan = {
  id: "1",
  nama: "Andi Rahman",
  email: "andi@example.org",
  telepon: "08123456",
  nama_perusahaan: "CV Karya",
  alamat: "Jl. Kenanga",
  tipe_pelanggan: "RETAIL",
  member_status: 1,
};

function tampilkan(data = pelanggan) {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  render(
    <table>
      <tbody>
        <BarisPelanggan pelanggan={data} onEdit={onEdit} onDelete={onDelete} />
      </tbody>
    </table>,
  );
  return { onEdit, onDelete };
}

it("menampilkan identitas, kontak, perusahaan, alamat dan status dalam lima kolom", () => {
  tampilkan();
  const kolom = screen.getAllByRole("cell");
  expect(kolom).toHaveLength(5);
  expect(kolom[0]).toHaveTextContent("AR");
  expect(kolom[0]).toHaveTextContent(pelanggan.nama);
  expect(kolom[0]).toHaveTextContent(pelanggan.email);
  expect(kolom[1]).toHaveTextContent(pelanggan.telepon);
  expect(kolom[2]).toHaveTextContent(pelanggan.nama_perusahaan);
  expect(kolom[2]).toHaveTextContent(pelanggan.alamat);
  expect(kolom[3]).toHaveTextContent("Member");
});

it("menggunakan nama perusahaan bila nama pelanggan kosong", () => {
  tampilkan({ ...pelanggan, nama: "", member_status: 0 });
  expect(screen.getByText("CV Karya")).toBeVisible();
  expect(screen.getByText("Reguler")).toBeVisible();
  expect(screen.getByRole("button", { name: "Ubah CV Karya" })).toBeVisible();
});

it("meneruskan pelanggan yang dipilih untuk setiap aksi", () => {
  const { onEdit, onDelete } = tampilkan();
  fireEvent.click(screen.getByRole("button", { name: "Ubah Andi Rahman" }));
  expect(onEdit).toHaveBeenCalledWith(pelanggan);
  expect(onDelete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Hapus Andi Rahman" }));
  expect(onDelete).toHaveBeenCalledWith(pelanggan);
});
