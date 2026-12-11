export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function duration(min: number): string {
  const t = Math.max(0, Math.round(min));
  const h = Math.floor(t / 60);
  const m = t % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function clock(min: number): { time: string; day: number } {
  const t = Math.round(min);
  const day = Math.floor(t / 1440);
  const inDay = ((t % 1440) + 1440) % 1440;
  const hh = String(Math.floor(inDay / 60)).padStart(2, "0");
  const mm = String(inDay % 60).padStart(2, "0");
  return { time: `${hh}:${mm}`, day };
}

export function km(n: number): string {
  return n < 20 ? `${n.toFixed(n % 1 === 0 ? 0 : 1)} km` : `${Math.round(n).toLocaleString("en-IN")} km`;
}

export function timeAgo(iso: string | Date): string {
  const then = typeof iso === "string" ? new Date(iso).getTime() : iso.getTime();
  const s = Math.max(1, Math.round((Date.now() - then) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}
