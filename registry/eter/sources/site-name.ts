/* "https://www.w3.org/TR/WCAG22/" → "w3.org" */
export function siteName(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url; // not a full address: show it as it came
  }
}
