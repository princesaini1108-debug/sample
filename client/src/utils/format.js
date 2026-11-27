export const fmtTime = (ms = 0) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');
export const fmtNum = (n) => (n == null ? '' : new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n));
export const artistNames = (t) => (t.artists || []).map((a) => a.name).join(', ');
