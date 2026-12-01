import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { pickResourceUrl } from './resources';
import ResourceLink from '../components/ResourceLink';

describe('resource links', () => {
  it('prefers the direct PDF, then open access copy, then publisher page', () => {
    expect(pickResourceUrl({ primary_location: { pdf_url: 'pdf', landing_page_url: 'page' }, doi: 'doi' })).toBe('pdf');
    expect(pickResourceUrl({ open_access: { oa_url: 'oa' }, primary_location: { landing_page_url: 'page' } })).toBe('oa');
    expect(pickResourceUrl({ primary_location: { landing_page_url: 'page' }, doi: 'doi' })).toBe('page');
    expect(pickResourceUrl({ doi: 'doi', id: 'openalex' })).toBe('doi');
    expect(pickResourceUrl({ id: 'openalex' })).toBe('openalex');
  });

  it('renders "Open PDF" for PDFs and "View Source" otherwise, in a new tab', () => {
    const { rerender } = render(<ResourceLink resource={{ title: 'Paper', url: 'https://x/p.pdf', hasPdf: true }} />);
    const pdf = screen.getByRole('link', { name: /open pdf: paper/i });
    expect(pdf).toHaveAttribute('href', 'https://x/p.pdf');
    expect(pdf).toHaveAttribute('target', '_blank');
    expect(pdf).toHaveAttribute('rel', 'noopener noreferrer');

    rerender(<ResourceLink resource={{ title: 'Book', url: 'https://doi.org/1', hasPdf: false }} />);
    expect(screen.getByRole('link', { name: /view source: book/i })).toHaveAttribute('href', 'https://doi.org/1');
  });
});
