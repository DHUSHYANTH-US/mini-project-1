// Store the stable catalogue reference alongside a user's note without requiring
// a schema migration. Only references from our own catalogue are resolved to URLs.
export function unpackNotes(notes = '') {
  const match = notes.match(/^\[giftora-listing:([a-zA-Z0-9-]+)\]\n?/);
  return { productId: match?.[1] || '', text: match ? notes.slice(match[0].length) : notes };
}
export function packNotes(productId, text) {
  return productId ? `[giftora-listing:${productId}]\n${text}` : text;
}
