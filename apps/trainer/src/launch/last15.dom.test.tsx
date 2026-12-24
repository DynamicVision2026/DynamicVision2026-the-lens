// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HOME, Home } from './Home';
import { Landing } from './Landing';
import { Last15Page, sendReader } from './Last15';
import { OTHER_BOOKS, SHELF, Shelf } from './Shelf';
import { L15, LAST15, LAST15_HS, last15Unlocked, releasedRun, youtubeId } from './last15.config';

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

  it('the front page (/): hero, then the shelf (app + every Amazon book), 運営会社, お問い合わせ', () => {
    const html = renderToStaticMarkup(<Home />);
    const at = (x: string) => html.indexOf(x);
    expect(at('hm-hero')).toBeGreaterThan(-1);
    expect(at('hm-hero')).toBeLessThan(at('id="shelf"'));
    expect(at('id="shelf"')).toBeLessThan(at('id="company"'));
    expect(at('id="company"')).toBeLessThan(at('id="contact"'));
    expect(html).toContain('href="mailto:info@beyondculture.ai?subject=');
    expect(html).not.toContain('<form');
    const ids = [...html.matchAll(/class="sh-card[^"]*" href="[^"]*" data-card="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(['last15-1', 'last15-2', 'last15-hs-1', 'lens-app', 'lens-book-chugaku-1', 'lens-book-koukou-1', 'lens-book-daigaku-1', 'wariai-100']);
  });

  it('the course page (/lens) no longer repeats the shelf', () => {
    const html = renderToStaticMarkup(<Landing />);
    expect(html).not.toContain('id="shelf"');
    expect(html).toContain('href="/#shelf"');
  });

  it('the 最後の15分 cards open /15; the app opens the courses; the 割合 book opens Amazon', () => {
    const html = renderToStaticMarkup(<Shelf />);
    expect(html).toContain('href="/15" data-card="last15-1"');
    expect(html).toContain('href="https://www.amazon.co.jp/dp/B0HVXWBMC3" data-card="last15-2" target="_blank"');
    expect(html).toContain('href="/lens" data-card="lens-app"');
    expect(html).toContain(`href="${OTHER_BOOKS[0]!.amazonUrl}" data-card="wariai-100" target="_blank"`);
    expect(html).toContain(SHELF.videos);
    expect(html).toContain(SHELF.newBadge);
  });

  it('chapters without a video say 順次公開, with the release plan above them; the form says what an email opens', () => {
    const html = renderToStaticMarkup(<Last15Page />);
    const pending = LAST15.chapters.some((c) => !youtubeId(c.youtube));
    // The release-plan note shows only while a chapter is still missing (all 12 are out since Dec 14).
    expect(html.includes(L15.pendingNote)).toBe(pending);
    expect(html).toContain(L15.readersBody);
    expect(html.split('>順次公開<').length - 1).toBe(LAST15.chapters.filter((c) => !youtubeId(c.youtube)).length);
    expect(html).not.toContain('準備中');
  });

  it('prices: 第1巻 ¥2,580, 第2巻 ¥1,650', () => {
    expect(LAST15.books.map((b) => b.price)).toEqual([2580, 1650]);
    const html = renderToStaticMarkup(<Shelf />);
    expect(html).toContain('¥2,580（税込）');
    expect(html).toContain('¥1,650（税込）');
  });

  it('高校入試数学 (/15hs): its own 12 chapters, 第1章 video in, sent with its book key and grades', async () => {
    const html = renderToStaticMarkup(<Last15Page series={LAST15_HS} />);
    expect(html).toContain(LAST15_HS.series);
    expect(html).toContain('第1章：放物線と面積');
    expect(html).toContain('第12章：水・回転体・円すいと球');
    expect(html).toContain('>中3<');
    // All 12 videos are in (Dec 24), so the 「順次公開」 note and labels are gone.
    expect(html).not.toContain(LAST15_HS.pendingNote);
    expect(html).not.toContain('順次公開');
    expect(html).toContain('href="https://www.amazon.co.jp/dp/B0HXL6T4JF"');
    expect(html).toContain('¥2,580（税込）');
    expect(html).not.toContain(L15.soon);
    expect(releasedRun(LAST15_HS)).toBe(12);
    expect(new Set(LAST15_HS.chapters.map((c) => youtubeId(c.youtube))).size).toBe(12);
    const ok = vi.fn(async () => new Response('{}', { status: 200 }));
    await sendReader('a@b.co', '中3', ok as unknown as typeof fetch, LAST15_HS);
    const [, init] = ok.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toMatchObject({ book: 'last15-hs', grade: '中3' });
  });

  it('the front page leads QR readers to the videos: hero button → a tile per book series under the hero', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="#videos"');
    expect(html.indexOf('id="videos"')).toBeGreaterThan(html.indexOf('hm-hero'));
    expect(html.indexOf('id="videos"')).toBeLessThan(html.indexOf('id="shelf"'));
    expect(html).toContain('href="/15" data-series="last15"');
    expect(html).toContain('href="/15hs" data-series="last15-hs"');
    expect(html).toContain('全12章 公開中');
    expect(html).toContain(HOME.videos.status(releasedRun(LAST15_HS), 12));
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
    expect(send).toHaveBeenCalledWith('parent@example.com', '', fetch, LAST15);
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('.l15-chapters.locked')).toBeNull();
    expect(last15Unlocked()).toBe(true);
    await act(async () => root.unmount());
  });

});
