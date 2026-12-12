// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Landing } from './Landing';
import { Last15Feature, Last15Page, sendReader } from './Last15';
import { LAST15, last15Unlocked, youtubeId } from './last15.config';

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

  it('leads the landing page, with both books and the way to the videos', () => {
    const html = renderToStaticMarkup(<Landing />);
    expect(html.indexOf('id="last15"')).toBeGreaterThan(-1);
    expect(html.indexOf('id="last15"')).toBeLessThan(html.indexOf('lp2-hero'));
    expect(html).toContain('href="/15"');
    for (const b of LAST15.books) expect(html).toContain(`data-book="${b.id}"`);
  });

  it('says 近日発売 until an Amazon link is set', () => {
    const html = renderToStaticMarkup(<Last15Feature />);
    expect(html).toContain('近日発売');
    expect(html).not.toContain('Amazonで見る');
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
