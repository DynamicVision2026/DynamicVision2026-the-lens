// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Landing } from './Landing';
import { Last15Page, sendReader } from './Last15';
import { OTHER_BOOKS, SHELF, Shelf } from './Shelf';
import { last15Unlocked, youtubeId } from './last15.config';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('最後の15分 series (Dec 12)', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = '';
  });

  it('reads a YouTube ID from an ID or any link', () => {
    expect(youtubeId('')).toBeNull();
    expect(youtubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?si=x')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('not a link')).toBeNull();
  });

  it('the shelf leads the landing page: app + every Amazon book, one card each', () => {
    const html = renderToStaticMarkup(<Landing />);
    expect(html.indexOf('id="shelf"')).toBeGreaterThan(-1);
    expect(html.indexOf('id="shelf"')).toBeLessThan(html.indexOf('lp2-hero'));
    expect(html).not.toContain('id="books"');
    const ids = [...html.matchAll(/class="sh-card[^"]*" href="[^"]*" data-card="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(['last15-1', 'last15-2', 'lens-app', 'lens-book-chugaku-1', 'lens-book-koukou-1', 'lens-book-daigaku-1', 'wariai-100']);
  });

  it('the 最後の15分 cards open /15; the app opens the courses; the 割合 book opens Amazon', () => {
    const html = renderToStaticMarkup(<Shelf />);
    expect(html).toContain('href="/15" data-card="last15-1"');
    expect(html).toContain('href="/15" data-card="last15-2"');
    expect(html).toContain('href="#courses" data-card="lens-app"');
    expect(html).toContain(`href="${OTHER_BOOKS[0]!.amazonUrl}" data-card="wariai-100" target="_blank"`);
    expect(html).toContain(SHELF.videos);
    expect(html).toContain(SHELF.soonBadge);
  });

  it('posts the email and maps the answers', async () => {
    const ok = vi.fn(async () => new Response('{}', { status: 200 }));
    expect(await sendReader('a@b.co', '小5', ok as unknown as typeof fetch)).toBe('ok');
    const [, init] = ok.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toMatchObject({ email: 'a@b.co', book: 'last15', grade: '小5' });
    expect(await sendReader('a@b.co', '', (async () => new Response('', { status: 400 })) as typeof fetch)).toBe('bad');
    expect(await sendReader('a@b.co', '', (async () => new Response('', { status: 429 })) as typeof fetch)).toBe('busy');
    expect(await sendReader('a@b.co', '', (async () => { throw new Error('offline'); }) as typeof fetch)).toBe('failed');
  });

  it('refuses a malformed email without sending', async () => {
    const send = vi.fn(async () => 'ok' as const);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => root.render(<Last15Page send={send} />));
    await act(async () => (el.querySelector('form') as HTMLFormElement).requestSubmit());
    expect(send).not.toHaveBeenCalled();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('メールアドレス');
    await act(async () => root.unmount());
  });
  it('unlocks the chapters after the email and remembers it', async () => {
    const send = vi.fn(async () => 'ok' as const);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => root.render(<Last15Page send={send} />));
    expect(el.querySelector('.l15-chapters.locked')).not.toBeNull();
    expect(el.querySelectorAll('.l15-chapters li')).toHaveLength(12);
    const input = el.querySelector('input[name=email]') as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setter.call(input, 'parent@example.com');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => (el.querySelector('form') as HTMLFormElement).requestSubmit());
    expect(send).toHaveBeenCalledWith('parent@example.com', '');
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('.l15-chapters.locked')).toBeNull();
    expect(last15Unlocked()).toBe(true);
    await act(async () => root.unmount());
  });

});
