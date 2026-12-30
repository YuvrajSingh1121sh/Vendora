// Matches every word typed, in any order: "cotton saree" finds "Handloom Cotton Saree".
export const matchesSearch = (query, ...fields) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = fields.join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
};
