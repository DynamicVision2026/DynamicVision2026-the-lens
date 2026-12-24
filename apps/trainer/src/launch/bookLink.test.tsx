// WO-026 §5: 「紙の問題集（Amazon）」 shows only when the Pass's book is live with an Amazon URL.
import { loadBundle } from '@lens/scenes';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { t } from '../i18n/ja';
import { BookLink, bookUrl } from './BookLink';
import { Courses } from './Landing';
import { SHELF, Shelf } from './Shelf';

const AMAZON = 'https://www.amazon.co.jp/dp/B000000000';

afterEach(() => vi.restoreAllMocks());

/** The bundle with only one Pass's book live (the others back in proof). */
function liveBundle(passId: string) {
  const b = loadBundle();
  const book = (p: object) => (p as { book?: object }).book;
  return {
    ...b,
    passes: b.passes!.map((p) =>
      p.id === passId ? { ...p, book: { ...book(p), status: 'live', amazon_url: AMAZON } } : { ...p, book: { ...book(p), status: 'proof', amazon_url: null } },
    ),
  };
}

describe('paperback link (WO-026 §5)', () => {
  it('needs both status live and an amazon_url', () => {
    expect(bookUrl({ status: 'live', amazon_url: AMAZON })).toBe(AMAZON);
    expect(bookUrl({ status: 'proof', amazon_url: AMAZON })).toBeNull();
    expect(bookUrl({ status: 'live', amazon_url: null })).toBeNull();
    expect(bookUrl(undefined)).toBeNull();
  });

  it('as shipped: all three books are live on Amazon', () => {
    expect(renderToStaticMarkup(<BookLink passId="chugaku_juken" />)).toContain('href="https://www.amazon.co.jp/dp/B0HN7PVL1K"');
    expect(renderToStaticMarkup(<BookLink passId="koukou_juken" />)).toContain('href="https://www.amazon.co.jp/dp/B0HN81B2JY"');
    expect(renderToStaticMarkup(<BookLink passId="daigaku_juken" />)).toContain('href="https://www.amazon.co.jp/dp/B0HNFWS6MJ"');
    expect(renderToStaticMarkup(<Courses />).split(t('book.amazon')).length - 1).toBe(3);
  });

  it('shelf: each live 視点レンズ book is a card with its cover and price, opening Amazon in a new tab', () => {
    const html = renderToStaticMarkup(<Shelf />);
    for (const [id, asin] of [['lens-book-chugaku-1', 'B0HN7PVL1K'], ['lens-book-koukou-1', 'B0HN81B2JY'], ['lens-book-daigaku-1', 'B0HNFWS6MJ']]) {
      expect(html).toContain(`data-card="${id}"`);
      expect(html).toContain(`src="/books/${id}.jpg"`);
      expect(html).toContain(`href="https://www.amazon.co.jp/dp/${asin}" data-card="${id}" target="_blank" rel="noopener"`);
    }
    expect(html.split('¥2,580（税込）').length - 1).toBe(5); // the 3 視点レンズ books + 最後の15分 第1巻 (中学受験算数, 高校入試数学)
  });

  it('shelf: a 視点レンズ book not yet live gets no card', async () => {
    const scenes = await import('@lens/scenes');
    vi.spyOn(scenes, 'loadBundle').mockReturnValue(liveBundle('koukou_juken') as ReturnType<typeof loadBundle>);
    const html = renderToStaticMarkup(<Shelf />);
    expect(html).toContain('data-card="lens-book-koukou-1"');
    expect(html).not.toContain('data-card="lens-book-chugaku-1"');
    expect(html).toContain(SHELF.title);
  });

  it('once live: a new-tab link on that Pass card only', async () => {
    const scenes = await import('@lens/scenes');
    vi.spyOn(scenes, 'loadBundle').mockReturnValue(liveBundle('koukou_juken') as ReturnType<typeof loadBundle>);
    const link = renderToStaticMarkup(<BookLink passId="koukou_juken" />);
    expect(link).toContain(`href="${AMAZON}"`);
    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noopener"');
    expect(link).toContain(t('book.amazon'));
    expect(renderToStaticMarkup(<BookLink passId="chugaku_juken" />)).toBe('');
    expect(renderToStaticMarkup(<Courses />).split(t('book.amazon')).length - 1).toBe(1);
  });
});
