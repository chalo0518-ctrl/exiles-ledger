export const PREVIEW_SUFFIX = "\u6e2c\u8a66\u7248";
const PREVIEW_MARK = ` \u00b7 ${PREVIEW_SUFFIX}`;

export function isPreviewBase(baseUrl: string): boolean {
  const trimmed = baseUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  const withSlash = trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
  return /\/preview\/$/.test(withSlash) || /\/pr-preview\/pr-\d+\/$/.test(withSlash);
}

export function withPreviewMark(phrase: string, baseUrl: string): string {
  if (!isPreviewBase(baseUrl) || phrase.endsWith(PREVIEW_MARK)) return phrase;
  return `${phrase}${PREVIEW_MARK}`;
}

export function applyPreviewTitle(html: string, baseUrl: string): string {
  if (!isPreviewBase(baseUrl)) return html;
  return html.replace(/<title>([^<]*)<\/title>/, (titleTag, title: string) => {
    if (title.endsWith(PREVIEW_MARK)) return titleTag;
    return `<title>${title}${PREVIEW_MARK}</title>`;
  });
}
