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
}

export interface Last15Series {
  /** Sent with the reader's email (the server's READER_BOOKS). */
  key: 'last15' | 'last15-hs';
  path: string;
  /** Short exam label, e.g. 中学受験算数. */
  exam: string;
  series: string;
  pageLead: string;
  pendingNote: string;
  grades: readonly string[];
  gradeLabel: string;
  books: Last15Book[];
  chapters: Last15Chapter[];
  readerApi: string;
}

const READER_API = (import.meta.env?.VITE_READER_API as string | undefined) || 'https://tsumazuki.beyondculture.ai/api/reader';

export const LAST15: Last15Series = {
  key: 'last15',
  path: '/15',
  exam: '中学受験算数',
  series: '中学受験算数　最後の15分、最初の一手。',
  pageLead: '『中学受験算数 最後の15分、最初の一手。』の各章を、動画で解説します。本を開いて、同じ問題を見ながらご覧ください。',
  pendingNote: '動画は順次公開しています。1月25日までに全12章がそろいます。',
  grades: ['小3以下', '小4', '小5', '小6', '中学生以上', '保護者・先生'],
  gradeLabel: 'お子さまの学年（任意）',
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
  /** Brian, Dec 12: the 12 chapters as printed in Book 1. */
  chapters: [
    { title: '動く点と面積の変化', youtube: 'https://youtu.be/n-4_5sD5Qyc' },
    { title: '平面図形の比と面積', youtube: 'https://youtu.be/WCFDKelWFhI' },
    { title: '規則性', youtube: 'https://youtu.be/7DZSM3yZQOs' },
    { title: '整数', youtube: 'https://youtu.be/aiUWKiabDh4' },
    { title: '場合の数', youtube: 'https://youtu.be/yFm5YtNZvN4' },
    { title: '新しいルール', youtube: 'https://youtu.be/w2hoWQIpPxA' },
    { title: '速さ', youtube: 'https://youtu.be/ZCSebdHHyTQ' },
    { title: '特殊算', youtube: 'https://youtu.be/tLJSfpTEBfo' },
    { title: '割合と比', youtube: 'https://youtu.be/Gn3e792YRu4' },
    { title: '立体', youtube: 'https://youtu.be/pr_sKsoFMEE' },
    { title: '水そう', youtube: 'https://youtu.be/uzJ-MBBOxdk' },
    { title: '立体の切断と体積', youtube: 'https://youtu.be/pEsLk5mizXw' },
  ] as Last15Chapter[],
  /** Where the reader's email goes (the つまずきマップ server; it accepts posts from lens.beyondculture.ai only). */
  readerApi: READER_API,
};

/** Dec 24 (Brian): 『高校入試数学 最後の15分、最初の一手。』 第1巻 (on Amazon since Dec 24). Its QR codes open
 *  lens.beyondculture.ai/; the front page's video section leads to /15hs. All 12 chapter videos are in. */
export const LAST15_HS: Last15Series = {
  key: 'last15-hs',
  path: '/15hs',
  exam: '高校入試数学',
  series: '高校入試数学　最後の15分、最初の一手。',
  pageLead: '『高校入試数学 最後の15分、最初の一手。』の各章を、動画で解説します。本を開いて、同じ問題を見ながらご覧ください。',
  pendingNote: '動画は順次公開しています。公開した章から、このページでご覧いただけます。',
  grades: ['中1', '中2', '中3', '高校生以上', '保護者・先生'],
  gradeLabel: '学年（任意）',
  books: [
    {
      id: 'last15-hs-1',
      kind: '第1巻　解説編・48題',
      title: '高校入試数学 最後の15分、最初の一手。',
      subtitle: '合否を分ける最後の大問を、白紙にしない48題',
      amazonUrl: 'https://www.amazon.co.jp/dp/B0HXL6T4JF',
      price: 2580,
      cover: '/books/last15-hs-1.jpg',
    },
  ],
  chapters: [
    { title: '放物線と面積', youtube: 'https://youtu.be/g8L5xIrc9lA' },
    { title: '一次関数の利用と動く点', youtube: 'https://youtu.be/NfzhYoVAPYY' },
    { title: '規則性と確率', youtube: 'https://youtu.be/32Cn5axH-6c' },
    { title: '円と角度・相似', youtube: 'https://youtu.be/n1CEUcg3nUM' },
    { title: '四角形と折り返しの相似', youtube: 'https://youtu.be/T960jtm7TSo' },
    { title: '合同の証明から長さへ', youtube: 'https://youtu.be/hMrch-c5FPg' },
    { title: '面積比', youtube: 'https://youtu.be/Qlo_XzaSm84' },
    { title: '三平方と円・おうぎ形', youtube: 'https://youtu.be/mIxs2XWZDig' },
    { title: '立体の体積・底面の選び直し', youtube: 'https://youtu.be/bKuiAp7RnTc' },
    { title: '空間の三平方と動く点', youtube: 'https://youtu.be/5tEPdI4xee8' },
    { title: '立体の切断と最短距離', youtube: 'https://youtu.be/OJJVgnUILRA' },
    { title: '水・回転体・円すいと球', youtube: 'https://youtu.be/ox9fFXEDrdA' },
  ],
  readerApi: READER_API,
};

export const LAST15_SERIES = [LAST15, LAST15_HS];

/** Released chapters in a row from 第1章. */
export function releasedRun(s: Last15Series): number {
  let n = 0;
  while (n < s.chapters.length && youtubeId(s.chapters[n]!.youtube)) n += 1;
  return n;
}

/** A YouTube video ID from an ID or any youtube.com / youtu.be link; null when empty or unrecognised. */
export function youtubeId(v: string): string | null {
  const s = v.trim();
  if (!s) return null;
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(s);
  return m ? m[1]! : null;
}

export const anyLast15Video = (s: Last15Series = LAST15) => s.chapters.some((c) => youtubeId(c.youtube));
export const allLast15Videos = (s: Last15Series = LAST15) => s.chapters.every((c) => youtubeId(c.youtube));


const UNLOCK_KEY = 'lens.v1.last15';
let unlockedMemory = false;

/** True once this device has left an email on /15 or /15hs (one email opens both series; a soft lock). */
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
  readersBody: '各章の解説動画（全12章）は、このサイトでご覧いただけます。メールアドレスを登録すると、公開済みの章からご覧いただけます（無料）。',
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
  pending: '順次公開',
  pendingNote: '動画は順次公開しています。1月25日までに全12章がそろいます。',
  play: '再生する',
  booksTitle: 'シリーズの本',
  back: 'トップへ',
} as const;
