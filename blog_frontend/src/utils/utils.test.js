import { describe, it, expect } from 'vitest';

import { calculateReadingTime } from './readingTime';
import { generateTableOfContents, slugify } from './tableOfContents';

describe('calculateReadingTime', () => {
  it('returns at least one minute', () => {
    expect(calculateReadingTime('')).toBe(1);
    expect(calculateReadingTime('short text')).toBe(1);
  });

  it('counts ~200 words per minute and ignores code blocks', () => {
    const words = Array.from({ length: 450 }, () => 'word').join(' ');
    const code = '```\n' + Array.from({ length: 1000 }, () => 'code').join(' ') + '\n```';
    expect(calculateReadingTime(`${words}\n${code}`)).toBe(3);
  });
});

describe('table of contents', () => {
  it('builds ids that match rendered headings', () => {
    expect(slugify('Hello, World!  Again')).toBe('hello-world-again');
  });

  it('collects headings with levels and strips inline markdown', () => {
    const toc = generateTableOfContents('# Intro\ntext\n## **Bold** part\n### [Link](https://x.y) here');
    expect(toc.map(({ id, title, level }) => ({ id, title, level }))).toEqual([
      { id: 'intro', title: 'Intro', level: 1 },
      { id: 'bold-part', title: 'Bold part', level: 2 },
      { id: 'link-here', title: 'Link here', level: 3 },
    ]);
  });

  it('ignores "#" lines inside code blocks', () => {
    const toc = generateTableOfContents('# Real\n```bash\n# just a comment\n```\n## Also real');
    expect(toc.map((item) => item.title)).toEqual(['Real', 'Also real']);
  });
});
