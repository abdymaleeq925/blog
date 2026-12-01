/**
 * Turns heading text into an id. Used both for rendered headings and for
 * the table of contents, so the two always match.
 */
export const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

/** Removes inline markdown (links, emphasis, code) so the title matches the rendered text. */
const stripInlineMarkdown = (text) =>
  text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+#+\s*$/, '')
    .trim();

/**
 * Builds a table of contents from markdown headings (# … ######),
 * ignoring lines inside fenced code blocks.
 */
export const generateTableOfContents = (markdownText) => {
  if (!markdownText) return [];

  const toc = [];
  let inCodeBlock = false;

  markdownText.split('\n').forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inCodeBlock = !inCodeBlock;
      return;
    }
    if (inCodeBlock) return;

    const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (!headerMatch) return;

    const title = stripInlineMarkdown(headerMatch[2]);
    toc.push({ id: slugify(title), title, level: headerMatch[1].length, lineIndex: index });
  });

  return toc;
};

/** Smoothly scrolls to a heading, leaving room for the header. */
export const scrollToHeading = (id) => {
  const element = document.getElementById(id);
  if (!element) return;
  const offset = 100;
  const top = element.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
  element.setAttribute('tabindex', '-1');
  element.focus({ preventScroll: true });
};
