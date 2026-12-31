import { z } from "zod";

const nominal = z
  .union([z.number(), z.string().trim().min(1)])
  .pipe(z.coerce.number().finite().nonnegative())
  .default(0);

export const skemaPencatatanKas = z
  .object({
    tanggal: z.string().date(),
    kategori_transaksi: z.string().trim().min(1),
    debit: nominal,
    kredit: nominal,
    keperluan: z.string().default(""),
    catatan: z.string().default(""),
  })
  .passthrough();
