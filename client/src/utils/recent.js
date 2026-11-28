const KEY = 'beatbox_recent';

export const getRecent = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export function addRecent(t) {
  if (!t?.id) return;
  const slim = { id: t.id, uri: t.uri, name: t.name, artists: t.artists, album: t.album, durationMs: t.durationMs, explicit: t.explicit };
  const list = [slim, ...getRecent().filter((x) => x.id !== t.id)].slice(0, 12);
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full */ }
}