import Image from "next/image";
import { useState, useRef, type ReactNode } from "react";
import { DocumentIcon, TutupIcon } from "@/components/icons/ContentIcons";
import type { Lampiran } from "@/lib/senin";
import { minta, tombol, redup } from "./bersama";

async function ringkas(gambar: File): Promise<File> {
  if (
    !["image/png", "image/jpeg"].includes(gambar.type) ||
    typeof createImageBitmap !== "function"
  )
    return gambar;
  try {
    const sumber = await createImageBitmap(gambar);
    try {
      const kanvas = document.createElement("canvas");
      kanvas.width = sumber.width;
      kanvas.height = sumber.height;
      const konteks = kanvas.getContext("2d");
      if (!konteks) return gambar;
      konteks.drawImage(sumber, 0, 0);
      const versi = await new Promise<Blob | null>((selesai) =>
        kanvas.toBlob(selesai, "image/webp", 0.94),
      );
      if (versi?.type === "image/webp" && versi.size < gambar.size)
        return new File(
          [versi],
          gambar.name.replace(/\.[^.]+$/, "") + ".webp",
          { type: versi.type },
        );
    } finally {
      sumber.close();
    }
  } catch {
    /* Pertahankan berkas asli jika peramban tidak mendukung kompresi. */
  }
  return gambar;
}
function alamat(id: string, kiriman: string) {
  return (
    "/api/senin/lampiran?id=" +
    encodeURIComponent(id) +
    "&kiriman=" +
    encodeURIComponent(kiriman)
  );
}
function gambar(l: Lampiran) {
  return /^image\/(jpeg|webp|png|gif)$/.test(l.jenis);
}
export function Pratinjau({
  daftar,
  kiriman,
  singkat = false,
}: {
  daftar: Lampiran[];
  kiriman: string;
  singkat?: boolean;
}) {
  if (!daftar.length) return null;
  if (singkat) {
    const pertama = daftar.find(gambar);
    return (
      <span className="block space-y-2">
        {pertama && (
          <Image
            src={alamat(pertama.id, kiriman)}
            alt={pertama.nama}
            width={480}
            height={240}
            unoptimized
            className="max-h-52 w-full rounded-xl object-cover object-top"
          />
        )}
        <span className={"flex items-center gap-1 " + redup}>
          <DocumentIcon />
          {daftar.length} lampiran
        </span>
      </span>
    );
  }
  return (
    <div className="grid gap-2">
      {daftar.map((l) => (
        <a
          key={l.id}
          href={alamat(l.id, kiriman)}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl border border-slate-200 p-2 hover:underline dark:border-slate-700"
        >
          {gambar(l) && (
            <Image
              src={alamat(l.id, kiriman)}
              alt={l.nama}
              width={640}
              height={420}
              unoptimized
              className="mb-2 max-h-80 w-full rounded-lg object-contain"
            />
          )}
          {l.nama} · {Math.ceil(l.ukuran / 1024)} KB
        </a>
      ))}
    </div>
  );
}

// Pertahankan ID unggahan yang berhasil jika pengiriman postingan perlu diulang.
export function useLampiran(awal: Lampiran[] = []) {
  const [daftar, atur] = useState<(Lampiran | File)[]>(awal);
  const [galat, setGalat] = useState("");
  const tempelan = useRef(new WeakSet<File>());
  const berhasil = useRef(new WeakMap<File, Lampiran>());
  function tambah(berkas: FileList, tempel = false) {
    const baru = Array.from(berkas);
    if (daftar.length + baru.length > 10) {
      setGalat("Maksimal 10 lampiran.");
      return;
    }
    if (baru.some((f) => !f.size || f.size > 4 * 1024 * 1024)) {
      setGalat("Pilih berkas yang tidak kosong dan berukuran maksimal 4 MB.");
      return;
    }
    if (tempel) baru.forEach((item) => tempelan.current.add(item));
    setGalat("");
    atur([...daftar, ...baru]);
  }
  async function unggah() {
    const hasil: Lampiran[] = [];
    for (const item of daftar) {
      if ("id" in item) {
        hasil.push(item);
        continue;
      }
      let data = berhasil.current.get(item);
      if (!data) {
        const body = new FormData();
        body.set(
          "berkas",
          tempelan.current.has(item) ? await ringkas(item) : item,
        );
        data = await minta<Lampiran>("/api/senin/lampiran", {
          method: "POST",
          body,
        });
        berhasil.current.set(item, data);
      }
      hasil.push(data);
    }
    return hasil;
  }
  return { daftar, atur, tambah, unggah, galat, setGalat };
}
export function Unggah({
  berkas,
  children,
}: {
  berkas: ReturnType<typeof useLampiran>;
  children: ReactNode;
}) {
  const { daftar, atur, tambah, galat, setGalat } = berkas;
  const input = useRef<HTMLInputElement>(null);
  return (
    <div
      className="space-y-2"
      onPaste={(e) => {
        if (e.clipboardData.files?.length) {
          e.preventDefault();
          tambah(e.clipboardData.files, true);
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!input.current?.matches(":disabled")) tambah(e.dataTransfer.files);
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={input}
          aria-label="Pilih berkas"
          type="file"
          className="hidden"
          multiple
          onChange={(e) => {
            if (e.target.files) tambah(e.target.files);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className={tombol}
          onClick={() => input.current?.click()}
        >
          <DocumentIcon />
          Lampiran
        </button>
        <span className={redup}>
          Tempel gambar atau seret berkas · Maks. 4 MB per berkas
        </span>
      </div>
      {galat && (
        <p role="alert" className="text-rose-700 dark:text-rose-300">
          {galat}
        </p>
      )}
      {daftar.map((item, i) => {
        const nama = "nama" in item ? item.nama : item.name;
        return (
          <div className="flex items-center justify-between gap-2" key={i}>
            <span>{nama}</span>
            <button
              type="button"
              className="p-2"
              aria-label={"Hapus " + nama}
              onClick={() => {
                atur(daftar.filter((_, j) => j !== i));
                setGalat("");
              }}
            >
              <TutupIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
}
