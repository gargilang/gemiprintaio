import { PencilIcon, TrashIcon } from "@/components/icons/ContentIcons";
import type { Pelanggan } from "@/lib/services/customers-service";

interface Props {
  pelanggan: Pelanggan;
  onEdit: (pelanggan: Pelanggan) => void;
  onDelete: (pelanggan: Pelanggan) => void;
}

export default function BarisPelanggan({ pelanggan, onEdit, onDelete }: Props) {
  const perusahaan = pelanggan.nama_perusahaan?.trim();
  const nama = pelanggan.nama?.trim() || perusahaan || "Tanpa nama";
  const organisasi = perusahaan !== nama ? perusahaan : null;
  const inisial = nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => Array.from(kata)[0])
    .join("")
    .toUpperCase();
  const member = pelanggan.member_status === 1;

  return (
    <tr className="border-b border-slate-200 bg-white text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0">
      <td className="px-4 py-4 max-lg:col-span-2">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[var(--blue)] to-blue-800 font-bold text-white dark:from-blue-600 dark:to-blue-900 dark:text-white"
          >
            {inisial}
          </span>
          <div className="min-w-0 wrap-anywhere">
            <div className="text-lg font-bold leading-tight">{nama}</div>
            {pelanggan.email && (
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">{pelanggan.email}</div>
            )}
          </div>
        </div>
      </td>
      <td className="px-3 py-4 wrap-anywhere tabular-nums max-lg:col-span-2">
        <span className="mr-2 text-sm text-slate-600 dark:text-slate-300 lg:hidden">Telepon</span>
        {pelanggan.telepon || "—"}
      </td>
      <td className="px-3 py-4 wrap-anywhere max-lg:col-span-2">
        {organisasi && <div className="font-semibold">{organisasi}</div>}
        {pelanggan.alamat && (
          <div className="text-sm text-slate-600 dark:text-slate-300">{pelanggan.alamat}</div>
        )}
        {!organisasi && !pelanggan.alamat && "—"}
      </td>
      <td className="px-1 py-4 lg:text-center">
        <span className={`inline-flex rounded-md px-2 py-1 text-sm font-semibold ${
          member
            ? "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100"
            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        }`}>
          {member ? "Member" : "Reguler"}
        </span>
      </td>
      <td className="py-4">
        <div className="flex justify-center gap-1">
          <button
            type="button"
            aria-label={`Ubah ${nama}`}
            title="Ubah"
            onClick={() => onEdit(pelanggan)}
            className="rounded-lg p-2 text-blue-700 hover:bg-blue-100 focus-visible:ring-2 dark:text-[var(--cyan)] dark:hover:bg-blue-900"
          >
            <PencilIcon size={20} />
          </button>
          <button
            type="button"
            aria-label={`Hapus ${nama}`}
            title="Hapus"
            onClick={() => onDelete(pelanggan)}
            className="rounded-lg p-2 text-rose-700 hover:bg-rose-100 focus-visible:ring-2 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <TrashIcon size={20} />
          </button>
        </div>
      </td>
    </tr>
  );
}
