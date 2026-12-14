// Dec 12 (Brian): the 『中学受験算数 最後の15分、最初の一手。』 series (2 paperbacks on Amazon) is the main
// feature of the landing page. The books' QR code brings readers to lens.beyondculture.ai; they open the
// 12 chapter video lessons at /15 after leaving an email (stored by the つまずきマップ server, /api/reader;
// the founder downloads the list from its /admin as readers.csv).
//
// FILL IN when ready (nothing else needs to change):
//   books[].amazonUrl  the Amazon page → the card shows 「Amazonで見る」 instead of 「近日発売」
//   books[].price      list price in yen (incl. tax), or null to hide it
//   books[].cover      '/books/last15-1.jpg' after adding the cover image to apps/trainer/public/books/
//   chapters[].title   the chapter's title as printed in the book
//   chapters[].youtube the YouTube video ID or link (e.g. 'https://youtu.be/AbCdEf12345')

export interface Last15Book {
  id: string;
  /** Short label on the card. */
  kind: string;
  title: string;
  subtitle: string;
  amazonUrl: string;
  price: number | null;
  cover: string;
}

export interface Last15Chapter {
  title: string;
  youtube: string;
  /** Planned release date (Japan time, 'YYYY-MM-DD') shown until the video is added; '' = まもなく公開. */
  release: string;
}

export const LAST15 = {
  series: '中学受験算数　最後の15分、最初の一手。',
  books: [
    {
      id: 'last15-1',
      kind: '第1巻　解説編・48題',
      title: '中学受験算数 最後の15分、最初の一手。',
      subtitle: '合否を分ける最後の2つの大問を、白紙にしない48題',
      amazonUrl: 'https://www.amazon.co.jp/dp/B0HVXF418Z',
      price: 2580,
      cover: '/books/last15-1.jpg',
    },
    {
      id: 'last15-2',
      kind: '第2巻　実践編・100題',
      title: '中学受験算数 実践100題 黄金の下書きトレーニング帳',
      subtitle: '本番と同じ「順不同」で、最初の一手を体にしみこませる',
      amazonUrl: 'https://www.amazon.co.jp/dp/B0HVXWBMC3',
      price: 1650,
      cover: '/books/last15-2.jpg',
    },
  ] as Last15Book[],
  /** Brian, Dec 12: the 12 chapters as printed in Book 1. Release dates (Dec 14): draft schedule, every 2 days. */
  chapters: [
    { title: '動く点と面積の変化', youtube: 'https://youtu.be/HSkaPVEuX0U', release: '' },
    { title: '平面図形の比と面積', youtube: '', release: '2026-12-18' },
    { title: '規則性', youtube: '', release: '2026-12-20' },
    { title: '整数', youtube: '', release: '2026-12-22' },
    { title: '場合の数', youtube: '', release: '2026-12-24' },
    { title: '新しいルール', youtube: '', release: '2026-12-26' },
    { title: '速さ', youtube: '', release: '2026-12-28' },
    { title: '特殊算', youtube: '', release: '2026-12-30' },
    { title: '割合と比', youtube: '', release: '2027-01-01' },
    { title: '立体', youtube: '', release: '2027-01-03' },
    { title: '水そう', youtube: '', release: '2027-01-05' },
    { title: '立体の切断と体積', youtube: '', release: '2027-01-07' },
  ] as Last15Chapter[],
  /** Where the reader's email goes (the つまずきマップ server; it accepts posts from lens.beyondculture.ai only). */
  readerApi: (import.meta.env?.VITE_READER_API as string | undefined) || 'https://tsumazuki.beyondculture.ai/api/reader',
};

/** A YouTube video ID from an ID or any youtube.com / youtu.be link; null when empty or unrecognised. */
export function youtubeId(v: string): string | null {
  const s = v.trim();
  if (!s) return null;
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(s);
  return m ? m[1]! : null;
}

export const anyLast15Video = () => LAST15.chapters.some((c) => youtubeId(c.youtube));
export const allLast15Videos = () => LAST15.chapters.every((c) => youtubeId(c.youtube));

/** Today in Japan as 'YYYY-MM-DD'. */
export function todayJst(now = Date.now()): string {
  return new Date(now + 9 * 3600_000).toISOString().slice(0, 10);
}

/** The label of a chapter whose video isn't added yet: its release date while it's ahead, else まもなく公開. */
export function releaseLabel(release: string, now = Date.now()): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release) || release <= todayJst(now)) return L15.soonLabel;
  const [, m, d] = release.split('-').map(Number);
  return L15.releaseOn(m!, d!);
}

const UNLOCK_KEY = 'lens.v1.last15';
let unlockedMemory = false;

/** True once this device has left an email on /15 (kept in the browser; a soft lock). */
export function last15Unlocked(): boolean {
  try {
    if (window.localStorage.getItem(UNLOCK_KEY) === '1') return true;
  } catch {
    // Storage blocked: the memory copy below.
  }
  return unlockedMemory;
}

export function rememberLast15Unlock(): void {
  unlockedMemory = true;
  try {
    window.localStorage.setItem(UNLOCK_KEY, '1');
  } catch {
    // Storage blocked: unlocked for this visit only.
  }
}

export const READER_GRADES = ['小3以下', '小4', '小5', '小6', '中学生以上', '保護者・先生'] as const;

/** Copy for the series block and the /15 page (Japanese: the books are Japanese only). No score promises. */
export const L15 = {
  kicker: 'NEW　中学受験算数の本・2冊シリーズ',
  soonBadge: 'Amazonで近日発売',
  liveBadge: 'Amazonで発売中',
  lead: '入試の後半、最後に残る大問で手が止まらないように。どこから手をつけるか、その「最初の一手」を12章で身につける解説編と、100題で手を動かして下書きを練習する練習編の2冊です。',
  buy: 'Amazonで見る',
  soon: '近日発売',
  price: (yen: number) => `¥${yen.toLocaleString('ja-JP')}（税込）`,
  readersTitle: '本をお持ちの方へ',
  readersBody: '各章の解説動画（全12章）は、このサイトでご覧いただけます。メールアドレスを登録するだけで、すべての動画がひらきます（無料）。',
  readersCta: '12章の動画授業をひらく',
  nav: '最後の15分',
  heroNews: 'NEW　『最後の15分、最初の一手。』の読者の方へ：12章の動画授業はこちら',
  // /15
  pageTitle: '12章の動画授業',
  pageLead: '『中学受験算数 最後の15分、最初の一手。』の各章を、動画で解説します。本を開いて、同じ問題を見ながらご覧ください。',
  formTitle: 'メールアドレスを登録して、動画をひらく',
  emailLabel: 'メールアドレス',
  gradeLabel: 'お子さまの学年（任意）',
  gradeNone: '選ばない',
  submit: '動画をひらく（無料）',
  sending: '送信しています…',
  consent: '登録すると、Beyond Culture（視点レンズ・最後の15分シリーズ）からのお知らせメールを受け取ることに同意したことになります。いつでも解除できます。',
  badEmail: 'メールアドレスを確かめてください。',
  failed: '送信できませんでした。通信を確かめて、もう一度お試しください。',
  tooMany: '短い時間に何度も送信されました。しばらくしてから、もう一度お試しください。',
  chaptersTitle: '各章の動画',
  chapter: (n: number) => `第${n}章`,
  rolling: '順次公開',
  releaseOn: (m: number, d: number) => `${m}月${d}日 公開予定`,
  soonLabel: 'まもなく公開',
  pendingNote: '動画は順次公開しています。公開日になった章から、このページでご覧いただけます。',
  play: '再生する',
  booksTitle: 'シリーズの本',
  back: 'トップへ',
} as const;
