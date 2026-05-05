export const formatMNT = (n: number): string => {
  if (!Number.isFinite(n)) return "0₮";
  return `${Math.round(n).toLocaleString("mn-MN")}₮`;
};

export const formatDate = (raw: string): string => {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("mn-MN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};
