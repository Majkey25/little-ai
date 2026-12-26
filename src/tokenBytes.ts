import type { TiktokenBPE } from "js-tiktoken/lite";

export type TokenBytes = {
  get(id: number): Uint8Array | undefined;
};

// Keep common tokens across edits without retaining a byte array for the whole vocabulary.
const MAX_CACHED_TOKENS = 4096;

// Index where each Base64 token starts, then decode only the requested IDs.
export function tokenBytes(ranks: TiktokenBPE): TokenBytes {
  const text = ranks.bpe_ranks;
  const starts: number[] = [];
  const decoded = new Map<number, Uint8Array>();
  let lineStart = 0;
  for (const line of text.split("\n")) {
    const rank = line.indexOf(" ") + 1;
    let space = line.indexOf(" ", rank);
    let id = Number(line.slice(rank, space));
    while (space !== -1) {
      starts[id++] = lineStart + space + 1;
      space = line.indexOf(" ", space + 1);
    }
    lineStart += line.length + 1;
  }
  return {
    get(id: number) {
      const cached = decoded.get(id);
      if (cached) return cached;
      const start = starts[id];
      if (start === undefined) return undefined;
      let end = start;
      while (end < text.length && text[end] !== " " && text[end] !== "\n") {
        end++;
      }
      const binary = atob(text.slice(start, end));
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      if (decoded.size >= MAX_CACHED_TOKENS) decoded.clear();
      decoded.set(id, bytes);
      return bytes;
    },
  };
}
