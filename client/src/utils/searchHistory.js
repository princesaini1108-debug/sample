const MAX = 12;
const key = (userId) => `beatbox_search_history_${userId || 'guest'}`;

export function getHistory(userId) {
  try { return JSON.parse(localStorage.getItem(key(userId))) || []; } catch { return []; }
}

export function addHistory(userId, term) {
  const t = term.trim();
  if (!t) return getHistory(userId);
  // same term purana ho to hata kar sabse upar rakho
  const list = [t, ...getHistory(userId).filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX);
  localStorage.setItem(key(userId), JSON.stringify(list));
  return list;
}

export function removeHistory(userId, term) {
  const list = getHistory(userId).filter((x) => x !== term);
  localStorage.setItem(key(userId), JSON.stringify(list));
  return list;
}

export function clearHistory(userId) {
  localStorage.removeItem(key(userId));
  return [];
}