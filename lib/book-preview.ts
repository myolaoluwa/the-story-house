// The preview is part of the same reviewed, revocable publication as its blurb.
export const excerptMarker = "[Read a sample]";
export function bookPreview(body: string) {
  const [blurb, ...parts] = body.split(/^\[(?:Read a sample|Look inside)\][ \t]*\r?$/m);
  const pages = parts
    .join("\n")
    .split(/^\[Page\][ \t]*\r?$/m)
    .map((p) => p.trim())
    .filter(Boolean);
  return { blurb: blurb.trim(), pages };
}
