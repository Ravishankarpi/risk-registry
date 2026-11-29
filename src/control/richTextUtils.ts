export const MAX_RICH_FILE_BYTES = 1024 * 1024;

const looksLikeHtml = (value: string): boolean => /<\/?[a-z][\s\S]*>/i.test(value);

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Converts stored plain text (pre-rich-text records) into HTML so it renders as paragraphs. */
export const toRichTextHtml = (value: string): string => {
  if (!value) return '';
  if (looksLikeHtml(value)) return value;
  return value
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHtml(line) || '<br>'}</p>`)
    .join('');
};

/** Flattens rich text to plain text, e.g. for grid rows, dashboard cards and CSV export. */
export const richTextToPlainText = (value: string): string => {
  if (!value) return '';
  if (!looksLikeHtml(value)) return value;
  const withBreaks = value.replace(/<\/(p|h[1-3]|li)>|<br\s*\/?>/gi, '\n');
  const doc = new DOMParser().parseFromString(withBreaks, 'text/html');
  return (doc.body.textContent || '').replace(/\n\s*\n/g, '\n').trim();
};

/** True when the rich text has no visible text and no images. */
export const isRichTextEmpty = (value: string): boolean =>
  !richTextToPlainText(value).trim() && !/<img\b/i.test(value);

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Reads a file as a data URL, or alerts and returns null when it exceeds the size cap. */
export const readLimitedFile = async (file: File): Promise<string | null> => {
  if (file.size > MAX_RICH_FILE_BYTES) {
    alert(`"${file.name}" is larger than 1 MB. Please choose a smaller file.`);
    return null;
  }
  return readFileAsDataUrl(file);
};

/** Accepts http(s), mailto and tel links; bare domains get https://. Returns null for anything else. */
export const toSafeUrl = (raw: string): string | null => {
  const value = raw.trim();
  if (!value) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return /^(https?|mailto|tel):/i.test(value) ? value : null;
  }
  return `https://${value}`;
};
