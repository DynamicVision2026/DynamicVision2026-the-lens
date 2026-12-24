// Dec 13 (Brian): the front page is a shelf — the 視点レンズ app plus every book we sell on Amazon, one card each.
// The 最後の15分 cards open /15 (its 12 chapter videos, after an email); every other card goes where it always
// did (the app → the courses below; the books → their Amazon page). Replaces the 最後の15分 block and the old
// 問題集 section, so no book appears twice. Japanese copy in every language: the books are Japanese.
import { loadBundle } from '@lens/scenes';
import { LAUNCH } from '../launch.config';
import { track } from './analytics';
import { bookUrl, passBook } from './BookLink';
import { LAST15, LAST15_HS } from './last15.config';

/** Other Amazon books (not from the course catalog). Cover: add the image to public/books/ and set its path. */
export const OTHER_BOOKS = [
  {
    id: 'wariai-100',
    label: '小学5・6年・世界の子どもの“ずるい”とき方',
    title: '割合 100%攻略本',
    amazonUrl: 'https://www.amazon.co.jp/dp/B0HTQWG8DY',
    cover: '/books/wariai-100.jpg',
  },
];

export const SHELF = {
  title: '講座と本',
  lead: '本をお持ちの方は、その本の表紙をタップしてください。『最後の15分、最初の一手。』（中学受験算数・高校入試数学）の動画授業は、本のカードからもひらけます。',
  app: {
    label: 'Webアプリ講座',
    title: '視点レンズ',
    sub: '中学受験・高校受験・大学受験。8つのレンズで「最初の一手」を選ぶ練習。',
    cta: '講座を見る',
  },
  newBadge: 'NEW',
  soonBadge: '近日発売',
  videos: '12章の動画授業をひらく',
  series: 'シリーズのページへ',
  amazon: 'Amazonで見る',
} as const;

export interface ShelfCard {
  id: string;
  href: string;
  external: boolean;
  label: string;
  title: string;
  sub?: string;
  cta: string;
  price?: number;
  badge?: string;
  cover: string;
  /** Lines for the text cover while there is no image. */
  typo?: { top: string; title: string[]; foot: string; tone: 'navy' | 'paper' | 'app' };
}

/** All the cards, in order: the two new books, the app, the 視点レンズ books, the other books. */
export function shelfCards(): ShelfCard[] {
  const cards: ShelfCard[] = [];
  LAST15.books.forEach((b, i) =>
    cards.push({
      id: b.id,
      // 第1巻 opens its 12 chapter videos (/15); 第2巻 has no videos, so once on Amazon it opens Amazon.
      href: i > 0 && b.amazonUrl ? b.amazonUrl : '/15',
      external: i > 0 && !!b.amazonUrl,
      label: b.kind,
      title: b.title,
      sub: b.subtitle,
      price: b.price ?? undefined,
      cta: i === 0 ? SHELF.videos : b.amazonUrl ? SHELF.amazon : SHELF.series,
      badge: b.amazonUrl ? SHELF.newBadge : SHELF.soonBadge,
      cover: b.cover,
      typo: { top: '中学受験算数', title: i === 0 ? ['最後の15分、', '最初の一手。'] : ['最後の15分、', '最初の一手。', '実践100題'], foot: i === 0 ? '解説編・48題' : '黄金の下書きトレーニング帳', tone: i === 0 ? 'navy' : 'paper' },
    }),
  );
  // Dec 24: 高校入試数学 最後の15分 第1巻 — opens its chapter videos (/15hs).
  for (const b of LAST15_HS.books)
    cards.push({
      id: b.id,
      href: LAST15_HS.path,
      external: false,
      label: `高校入試数学・${b.kind}`,
      title: b.title,
      sub: b.subtitle,
      price: b.price ?? undefined,
      cta: SHELF.videos,
      badge: b.amazonUrl ? SHELF.newBadge : SHELF.soonBadge,
      cover: b.cover,
    });
  cards.push({
    id: 'lens-app',
    href: '/lens',
    external: false,
    label: SHELF.app.label,
    title: SHELF.app.title,
    sub: SHELF.app.sub,
    cta: SHELF.app.cta,
    cover: '',
    typo: { top: 'Webアプリ', title: ['視点レンズ'], foot: '8つのレンズ', tone: 'app' },
  });
  for (const p of loadBundle().passes ?? []) {
    if (!LAUNCH.passes[p.id]) continue;
    const book = passBook(p.id);
    const url = bookUrl(book);
    if (!book?.id || !url) continue;
    cards.push({ id: book.id, href: url, external: true, label: book.audience_ja ?? '', title: book.title_ja ?? '', cta: SHELF.amazon, price: book.price_jpy ?? undefined, cover: `/books/${book.id}.jpg` });
  }
  for (const b of OTHER_BOOKS)
    cards.push({
      id: b.id,
      href: b.amazonUrl,
      external: true,
      label: b.label,
      title: b.title,
      cta: SHELF.amazon,
      cover: b.cover,
      typo: { top: '世界の子どもの“ずるい”とき方', title: ['割合', '100%攻略本'], foot: '小5〜小6', tone: 'paper' },
    });
  return cards;
}

function Cover({ c }: { c: ShelfCard }) {
  if (c.cover) return <img className="sh-cover" src={c.cover} alt="" width={240} height={339} loading="lazy" />;
  const t = c.typo!;
  return (
    <div className={`sh-cover typo ${t.tone}`} aria-hidden="true">
      <span className="top">{t.top}</span>
      <strong>
        {t.title.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </strong>
      <span className="foot">{t.foot}</span>
    </div>
  );
}

export function Shelf() {
  return (
    <section className="sh-shelf" id="shelf">
      <div className="lp2-wrap">
        <h2>{SHELF.title}</h2>
        <p className="lead">{SHELF.lead}</p>
        <div className="sh-grid">
          {shelfCards().map((c) => (
            <a
              key={c.id}
              className={`sh-card${c.id === 'lens-app' ? ' app' : ''}`}
              href={c.href}
              data-card={c.id}
              {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}
              onClick={() => track({ name: 'book_click', params: { pass: c.id } })}
            >
              <Cover c={c} />
              <span className="body">
                {c.badge && <span className="badge">{c.badge}</span>}
                <span className="label">{c.label}</span>
                <strong className="title">{c.title}</strong>
                {c.sub && <span className="sub">{c.sub}</span>}
                {c.price ? <span className="price">¥{c.price.toLocaleString('ja-JP')}（税込）</span> : null}
                <span className="cta">{c.cta} →</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
