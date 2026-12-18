/**
 * FINDIT Smart Matching Engine
 *
 * Compares lost-item reports with found-item reports and produces a
 * similarity score between 0 and 100. This is a similarity estimate,
 * not proof that two reports concern the same physical object.
 *
 * Implements a working rule-based / semantic fallback engine so the
 * feature works without any external AI provider.
 */

const _normalize = (text) => {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const _tokens = (text) => _normalize(text).split(/\s+/).filter(Boolean);

const _tokenOverlapScore = (a, b) => {
  const ta = new Set(_tokens(a));
  const tb = new Set(_tokens(b));
  if (ta.size === 0 && tb.size === 0) return 0;
  if (ta.size === 0 || tb.size === 0) return 0;
  const intersection = new Set([...ta].filter((t) => tb.has(t)));
  const union = new Set([...ta, ...tb]);
  return intersection.size / union.size; // Jaccard 0..1
};

const _exactOrContains = (a, b) => {
  const na = _normalize(a);
  const nb = _normalize(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.75;
  return 0;
};

// Category compatibility: exact match, or related groups
const _categoryScore = (catA, catB) => {
  const a = _normalize(catA);
  const b = _normalize(catB);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const groups = [
    ['mobile phone', 'mobile phones', 'phone', 'smartphone', 'electronics'],
    ['wallet', 'wallets'],
    ['bag', 'bags', 'backpack', 'backpacks'],
    ['key', 'keys'],
    ['clothing', 'clothes', 'apparel'],
    ['book', 'books', 'textbook'],
    ['document', 'documents', 'id', 'passport'],
    ['electronics', 'laptop', 'tablet', 'headphones'],
    ['jewelry', 'jewellery'],
    ['accessory', 'accessories'],
    ['other', 'others'],
  ];

  for (const group of groups) {
    const aIn = group.includes(a);
    const bIn = group.includes(b);
    if (aIn && bIn) return 1;
  }
  return 0.25; // weak cross-category similarity
};

const computeScore = (lost, found) => {
  const weights = {
    category: 25,
    itemName: 20,
    description: 20,
    brand: 10,
    color: 10,
    distinguishingFeatures: 5,
    location: 5,
    date: 5,
  };

  const scores = {};

  // Category is a gatekeeper: if very dissimilar, no match
  scores.category = _categoryScore(lost.category, found.category);
  if (scores.category < 0.5) {
    return {
      score: 0,
      maxPossible: 100,
      reasons: ['Category mismatch'],
      details: scores,
    };
  }

  scores.itemName = _exactOrContains(lost.itemName, found.itemName);
  scores.description = _tokenOverlapScore(
    lost.description,
    found.description,
  );
  scores.brand = _exactOrContains(lost.brand, found.brand);
  scores.color = _exactOrContains(lost.color, found.color);
  scores.distinguishingFeatures = _tokenOverlapScore(
    lost.distinguishingFeatures,
    found.distinguishingFeatures,
  );

  // Location proximity: same location string -> high; partial -> medium
  scores.location = _exactOrContains(lost.location, found.foundLocation);
  if (scores.location === 0 && lost.location && found.foundLocation) {
    scores.location = _tokenOverlapScore(lost.location, found.foundLocation);
  }

  // Date proximity: within same day = 1, within 7 days = 0.6, within 30 = 0.3
  scores.date = _dateScore(lost.dateLost, found.foundDate);

  let weighted = 0;
  let maxPossible = 0;
  for (const key of Object.keys(weights)) {
    maxPossible += weights[key] * (scores[key] !== undefined ? 1 : 0);
    weighted += weights[key] * (scores[key] || 0);
  }

  const score = Math.round((weighted / maxPossible) * 100);

  const reasons = [];
  if (scores.category >= 0.5) reasons.push('Matching category');
  if (scores.itemName >= 0.75) reasons.push('Similar item name');
  else if (scores.itemName > 0) reasons.push('Related item name');
  if (scores.description > 0.3) reasons.push('Description overlap');
  if (scores.brand >= 0.75) reasons.push('Same brand');
  if (scores.color >= 0.75) reasons.push('Same color');
  if (scores.distinguishingFeatures > 0.2)
    reasons.push('Shared distinguishing features');
  if (scores.location > 0.5) reasons.push('Same location');
  else if (scores.location > 0) reasons.push('Nearby location');
  if (scores.date >= 0.6) reasons.push('Close dates');
  else if (scores.date > 0) reasons.push('Similar timeframe');

  if (reasons.length === 0) reasons.push('Basic category compatibility');

  return {
    score: Math.min(100, Math.max(0, score)),
    maxPossible: 100,
    reasons,
    details: scores,
  };
};

const _dateScore = (dateA, dateB) => {
  if (!dateA || !dateB) return 0;
  const a = new Date(dateA);
  const b = new Date(dateB);
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
  const diffDays = Math.abs(a - b) / (1000 * 60 * 60 * 24);
  if (diffDays <= 1) return 1;
  if (diffDays <= 7) return 0.6;
  if (diffDays <= 30) return 0.3;
  return 0;
};

module.exports = { computeScore };
