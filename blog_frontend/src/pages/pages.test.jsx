import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import { splitLatest } from './Posts';
import { pickSimilarPosts } from './PostDetail';
import Contacts from './Contacts';
import { API_URL, CONTACT_EMAIL, OFFICE_ADDRESS } from '../utils/constants';

const posts = [
  { _id: '1', title: 'Oldest', category: 'Quantum' },
  { _id: '2', title: 'Middle', category: 'Healthcare' },
  { _id: '3', title: 'Newest', category: 'Quantum' },
];

describe('Posts page: splitLatest', () => {
  it('shows the newest post as latest and does not repeat it or drop the first one', () => {
    const { latest, rest } = splitLatest(posts);
    expect(latest.title).toBe('Newest');
    expect(rest.map((p) => p.title)).toEqual(['Middle', 'Oldest']);
  });

  it('handles an empty list', () => {
    expect(splitLatest([])).toEqual({ latest: null, rest: [] });
  });
});

describe('PostDetail: pickSimilarPosts', () => {
  it('excludes the current post and prefers the same category', () => {
    const similar = pickSimilarPosts(
      [...posts, { _id: '4', title: 'Other', category: 'Environment' }],
      { _id: '1', category: 'Quantum' }
    );
    expect(similar.map((p) => p._id)).toEqual(['3', '4', '2']);
  });
});

describe('Contacts page', () => {
  afterEach(() => vi.restoreAllMocks());

  const renderContacts = () =>
    render(
      <HelmetProvider>
        <MemoryRouter>
          <Contacts />
        </MemoryRouter>
      </HelmetProvider>
    );

  it('shows the real e-mail and office address', () => {
    renderContacts();
    expect(screen.getAllByRole('button', { name: new RegExp(CONTACT_EMAIL) })).toHaveLength(2);
    expect(screen.getByText(`Address: ${OFFICE_ADDRESS}`)).toBeInTheDocument();
  });

  it('sends the form to the configured API, not to localhost', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, json: async () => ({}) });
    const user = userEvent.setup();
    renderContacts();

    await user.type(screen.getByLabelText(/First Name/i), 'Ann');
    await user.type(screen.getByLabelText(/Last Name/i), 'Lee');
    await user.type(screen.getByLabelText(/^Email/i), 'ann@example.com');
    await user.type(screen.getByLabelText(/Your message/i), 'Hello!');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_URL}/messages`);
    expect(JSON.parse(options.body)).toMatchObject({ firstName: 'Ann', lastName: 'Lee', email: 'ann@example.com', message: 'Hello!' });
  });
});
