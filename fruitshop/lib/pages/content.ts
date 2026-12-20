export function hasRealContent(html: string): boolean {
  if (/<(img|figure|table|hr|iframe|video|audio)\b/i.test(html)) return true;

  const text = html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();

  return text.length > 0;
}
