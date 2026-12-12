// Keep the 19-token Czech example together and the byte inspector near the buttons on phones.
const pageSize = 20;

export function tokenPage(ids: readonly number[], selected: number) {
  const start = Math.floor(selected / pageSize) * pageSize;
  return ids.slice(start, start + pageSize).map((id, offset) => ({
    id,
    index: start + offset,
  }));
}

export function tokenPreview(piece: string): string {
  const preview = piece
    .replaceAll(" ", "␣")
    .replaceAll("\n", "↵")
    .replaceAll("\t", "⇥");
  if (/^([ \t\n])\1+$/.test(piece)) {
    const compact = `${preview[0]} × ${piece.length}`;
    if (compact.length < preview.length) return compact;
  }
  return preview || "∅";
}
