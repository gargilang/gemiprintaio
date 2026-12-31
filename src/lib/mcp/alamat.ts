export const asal = "https://app.gemiprint.com";
export const sumber = asal + "/api/mcp";
export const tanpaCache = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

/**
 * Validasi asal POST formulir same-origin.
 * Firefox / Zen Browser mengirim `Origin: null` bila halaman memakai
 * `Referrer-Policy: no-referrer`, namun tetap menyertakan header terlarang
 * `Sec-Fetch-Site: same-origin` yang tidak bisa dipalsukan situs luar.
 */
export function asalFormulirSah(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (origin && origin !== "null") return origin === asal;
  return req.headers.get("sec-fetch-site") === "same-origin";
}
