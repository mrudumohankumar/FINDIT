const words = value => new Set(String(value || '').toLowerCase().match(/[a-z0-9]+/g) || []);
export function scoreMatch(a, b) {
  const reasons = [];
  let score = 0;
  if (a.category?.toLowerCase() === b.category?.toLowerCase()) { score += 25; reasons.push('Same category'); }
  const A = words(`${a.title} ${a.description}`), B = words(`${b.title} ${b.description}`);
  const overlap = [...A].filter(w => B.has(w) && w.length > 2);
  const union = new Set([...A, ...B]);
  const similarity = union.size ? overlap.length / union.size : 0;
  const textPoints = Math.round(similarity * 45);
  score += textPoints;
  if (textPoints >= 8) reasons.push('Similar descriptions');
  const locA = String(a.location || '').toLowerCase(), locB = String(b.location || '').toLowerCase();
  if (locA && locB && (locA.includes(locB) || locB.includes(locA) || locA.split(/[ ,]/).some(x => x.length > 3 && locB.includes(x)))) {
    score += 20; reasons.push('Nearby or matching location');
  }
  const days = Math.abs(new Date(a.date) - new Date(b.date)) / 86400000;
  if (days <= 7) { score += 10; reasons.push('Reported within seven days'); }
  return { percentage: Math.min(99, score), reasons };
}
