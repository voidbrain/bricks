export interface TextPart {
  readonly text: string;
  readonly match: boolean;
}

/** `text` cut into parts, each occurrence of `query` (ignoring case) marked as a match. */
export function highlightParts(text: string, query: string): readonly TextPart[] {
  const q = query.toLowerCase();
  if (!q) return [{ text, match: false }];
  const parts: TextPart[] = [];
  const lower = text.toLowerCase();
  let from = 0;
  for (let at = lower.indexOf(q); at >= 0; at = lower.indexOf(q, from)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + q.length), match: true });
    from = at + q.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts;
}
