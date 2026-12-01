import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, matchPath } from 'react-router-dom';

import Footer, { FOOTER_GROUPS } from './Footer';
import Pager from './Pager';
import Comment from './Comment';
import { countComments } from './PostItem';
import themeReducer, { toggleTheme } from '../redux/themeSlice';

const APP_ROUTES = ['/', '/posts', '/videos', '/resources', '/contact-us', '/profile/:userId', '/posts/post-detail/:postId'];

describe('Footer', () => {
  it('links only to routes that exist', () => {
    const paths = FOOTER_GROUPS.flatMap((group) => group.items.map((item) => new URL(item.to, 'http://x').pathname));
    paths.forEach((path) => {
      expect(APP_ROUTES.some((route) => matchPath(route, path)), `${path} is not a real route`).toBe(true);
    });
  });

  it('renders labelled social links that open in a new tab safely', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    const github = screen.getByRole('link', { name: /github/i });
    expect(github).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
});

describe('Pager', () => {
  it('disables buttons at the edges and reports page changes', async () => {
    const onChange = vi.fn();
    render(<Pager currentPage={1} totalPages={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('renders nothing for a single page', () => {
    const { container } = render(<Pager currentPage={1} totalPages={1} onChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('Comment', () => {
  const baseProps = {
    postAuthorId: 'author',
    isLoggedIn: true,
    onLoginRequired: vi.fn(),
    onLike: vi.fn(),
    onReplyToggle: vi.fn(),
    onReply: vi.fn(),
    state: { commentLikes: {}, isReplyOpen: {}, replyComment: '' },
    setState: vi.fn(),
  };
  const comment = { _id: 'c1', text: 'Hi', user: { _id: 'me', fullName: 'Me' }, parentCommentId: null, replies: [] };

  it('lets the author delete their own comment', async () => {
    const onDelete = vi.fn();
    render(<Comment {...baseProps} userId="me" comment={comment} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: /delete comment/i }));
    expect(onDelete).toHaveBeenCalledWith(comment);
  });

  it('hides the delete button on other people’s comments', () => {
    render(<Comment {...baseProps} userId="someone-else" comment={comment} onDelete={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /delete comment/i })).not.toBeInTheDocument();
  });

  it('asks guests to log in instead of liking', async () => {
    const onLoginRequired = vi.fn();
    render(<Comment {...baseProps} isLoggedIn={false} userId={undefined} onLoginRequired={onLoginRequired} comment={comment} onDelete={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /like comment/i }));
    expect(onLoginRequired).toHaveBeenCalled();
  });
});

describe('countComments', () => {
  it('counts top-level comments and their direct replies', () => {
    expect(countComments([{ replies: ['a', 'b'] }, { replies: [] }])).toBe(4);
    expect(countComments()).toBe(0);
  });
});

describe('theme', () => {
  it('remembers the chosen theme', () => {
    const state = themeReducer({ value: 'dark' }, toggleTheme());
    expect(state.value).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('light');
  });
});

describe('imports', () => {
  it('uses ESM paths for MUI icons (CommonJS deep imports crash under Vite)', async () => {
    const files = import.meta.glob('/src/**/*.{js,jsx}', { query: '?raw', import: 'default', eager: true });
    const offenders = Object.entries(files)
      .filter(([, source]) => /['"]@mui\/icons-material\/(?!esm\/)[A-Za-z]+['"]/.test(source))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });
});
