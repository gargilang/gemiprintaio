interface IconProps {
  className?: string;
  size?: number;
}

const bentuk = {
  penyangga: "M6 2h12v16H6zM4 22h16M12 18v4M9 6h6M9 10h4",
  spanduk: "M2 4h20v13H2zM6 8h12M8 12h8M7 17l-2 4m12-4 2 4",
  kartu:
    "M2 7h17v13H2zM5 4h17v13M12 11h4m-4 4h3M5 17c0-2 4-2 4 0M8.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
  stiker: "M21 12A9 9 0 1 0 12 21l9-9ZM12 21v-4a5 5 0 0 1 5-5h4",
  brosur: "M2 4l7 2 6-3 7 2v15l-7-2-6 3-7-2zM9 6v15M15 3v15",
  foto: "M2 4h20v16H2zM2 17l6-6 5 5 4-4 5 5M17 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  tinta: "M12 2C9 6 5 10 5 15a7 7 0 0 0 14 0c0-5-4-9-7-13ZM9 15c0 2 1 3 3 3",
  gelas:
    "M3 6h14v10a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 8h2a3 3 0 0 1 3 3v1a4 4 0 0 1-4 4h-1M7 10v6",
  lembar: "M6 2h9l4 4v13H6zM15 2v5h4M3 6v16h13M10 11h5M10 15h4",
  cetak: "M6 8V2h12v6M6 17H2V8h20v9h-4M6 14h12v8H6zM17 11h1",
};

function pilihBentuk(nama: string) {
  if (/roll.?up|stand|x.?banner/i.test(nama)) return bentuk.penyangga;
  if (/spanduk|banner|flexi|baliho/i.test(nama)) return bentuk.spanduk;
  if (/kartu|id.?card/i.test(nama)) return bentuk.kartu;
  if (/stic?ker|vinil|vinyl|label/i.test(nama)) return bentuk.stiker;
  if (/brosur|lipat|leaflet|buku/i.test(nama)) return bentuk.brosur;
  if (/mug|gelas|tumbler/i.test(nama)) return bentuk.gelas;
  if (/foto|photo|kanvas/i.test(nama)) return bentuk.foto;
  if (/tinta|\bink\b/i.test(nama)) return bentuk.tinta;
  if (/kertas|lembar|laminasi|finishing/i.test(nama)) return bentuk.lembar;
  return bentuk.cetak;
}

export function IkonProdukKasir({
  nama,
  className = "",
  size = 32,
}: IconProps & { nama: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={pilihBentuk(nama)} />
    </svg>
  );
}

export function IkonPopuler({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="m12 2 3.15 6.34L22 9.38l-5 4.9 1.18 6.92L12 18l-6.18 3.2L7 14.28l-5-4.9 6.85-1.04Z" />
    </svg>
  );
}
