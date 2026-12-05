const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
export const baht = (satang) =>
  (satang / 100).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ฿";
export const shortDay = (d) =>
  new Date(d + "T00:00").toLocaleDateString("th-TH", { day: "numeric", month: "short" });
export const defaultDate = (month) => (today().startsWith(month) ? today() : month + "-01");
