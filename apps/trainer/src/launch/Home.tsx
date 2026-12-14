// Dec 13 (Brian): lens.beyondculture.ai/ is the official front page ("cover page") for everything we sell:
// hero → the shelf (the 視点レンズ app + every Amazon book) → 運営会社 → お問い合わせ (email, no form) → footer.
// The 視点レンズ course page moved to /lens. Japanese only (the books are Japanese).
import { LAUNCH } from '../launch.config';
import { Logo, PAGE_VARS, useLandingFont } from './Landing';
import { LAST15, youtubeId } from './last15.config';
import { Shelf } from './Shelf';

export const HOME = {
  brand: '視点レンズ',
  brandSub: '算数・数学の講座と本',
  nav: { shelf: '講座と本', company: '運営会社', contact: 'お問い合わせ', owned: '購入済みの方' },
  eyebrow: '中学受験・高校受験・大学受験の算数／数学',
  h1: ['迷う時間を削る。', 'その分を、見直しと次の1問へ。'] as const,
  sub: 'Webで学ぶ講座「視点レンズ」と、Amazonで買える紙の本。問題を見たとき、どこから手をつけるか——その「最初の一手」を選ぶ力を育てます。',
  honesty: '点数は約束しません。時間は、測ってお見せします。',
  toVideos: '▶ 12章の動画授業を見る（無料）',
  toShelf: '本をお持ちの方',
  toCourse: '講座「視点レンズ」を見る',
  videos: {
    badge: '無料・ダウンロード不要・メール登録だけ',
    title: '『最後の15分、最初の一手。』12章の動画授業',
    lead: '本の各章を、動画で解説します。本を開いて、同じ問題を見ながらどうぞ。スマホでもパソコンでも、メールアドレスを登録するだけですぐに見られます。',
    status: (n: number, total: number) => (n >= total ? `全${total}章 公開中` : n === 0 ? `全${total}章 順次公開` : `公開中：第1章〜第${n}章／全${total}章`),
    cta: '動画授業を見る（無料）',
    thumbAlt: '第1章の動画',
  },
  company: {
    title: '運営会社',
    rows: [
      ['会社名', 'Beyond Culture 獨歩文化株式会社'],
      ['所在地', '東京都大田区'],
      ['事業内容', '教育用のWebアプリと書籍の企画・制作・販売'],
      ['お問い合わせ', LAUNCH.supportEmail],
      ['Webサイト', 'beyondculture.ai'],
    ] as const,
    legal: '特定商取引法に基づく表記',
  },
  contact: {
    title: 'お問い合わせ',
    lead: '本の内容、講座、ご購入についてのご質問は、メールでお送りください。内容を確認して、担当者からメールでお返事します。',
    hint: '本についてのご質問は書名と章を、講座についてはご注文番号を、あわせてお書きください。',
    button: 'メールを書く',
    subject: 'お問い合わせ（lens.beyondculture.ai）',
  },
  footer: { privacy: 'プライバシー', external: '外部送信について', tokushoho: '特定商取引法に基づく表記', company: '運営会社のサイト' },
  copyright: '© 2026 Beyond Culture 獨歩文化株式会社',
} as const;

const mailto = `mailto:${LAUNCH.supportEmail}?subject=${encodeURIComponent(HOME.contact.subject)}`;

export function Home() {
  useLandingFont();
  return (
    <div className="lp2 hm" style={PAGE_VARS}>
      <header className="lp2-wrap lp2-header">
        <a href="/" className="lp2-brand hm-brand">
          <Logo />
          <span>
            {HOME.brand}
            <small>{HOME.brandSub}</small>
          </span>
        </a>
        <nav className="lp2-nav">
          <a href="#shelf">{HOME.nav.shelf}</a>
          <a href="#company">{HOME.nav.company}</a>
          <a href="#contact">{HOME.nav.contact}</a>
          <a href="/lens#access" className="pill">
            {HOME.nav.owned}
          </a>
        </nav>
      </header>

      <main>
        <section className="lp2-wrap hm-hero">
          <p className="eyebrow">{HOME.eyebrow}</p>
          <h1>
            {HOME.h1.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
          <p className="sub">{HOME.sub}</p>
          <div className="lp2-ctas">
            <a className="lp2-btn solid hm-video-btn" href="/15">
              {HOME.toVideos}
            </a>
            <a className="lp2-btn outline" href="#shelf">
              {HOME.toShelf}
            </a>
            <a className="lp2-btn outline" href="/lens">
              {HOME.toCourse}
            </a>
          </div>
          <p className="note">{HOME.honesty}</p>
        </section>

        <VideoBanner />

        <Shelf />

        <section className="lp2-wrap lp2-section hm-company" id="company">
          <h2>{HOME.company.title}</h2>
          <dl className="lp2-card">
            {HOME.company.rows.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  {k === 'お問い合わせ' ? (
                    <a href={mailto}>{val}</a>
                  ) : k === 'Webサイト' ? (
                    <a href={LAUNCH.companyUrl} target="_blank" rel="noopener">
                      {val}
                    </a>
                  ) : (
                    val
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="note">
            <a href={LAUNCH.tokushohoUrl} target="_blank" rel="noopener">
              {HOME.company.legal}
            </a>
          </p>
        </section>

        <section className="lp2-wrap lp2-section hm-contact" id="contact">
          <div className="lp2-card big">
            <h2>{HOME.contact.title}</h2>
            <p>{HOME.contact.lead}</p>
            <a className="hm-mail" href={mailto}>
              {LAUNCH.supportEmail}
            </a>
            <p className="note">{HOME.contact.hint}</p>
            <a className="lp2-btn solid" href={mailto}>
              {HOME.contact.button}
            </a>
          </div>
        </section>
      </main>

      <footer className="lp2-footer">
        <div className="lp2-wrap">
          <span>{HOME.copyright}</span>
          <nav>
            <a href={LAUNCH.tokushohoUrl}>{HOME.footer.tokushoho}</a>
            <a href="/privacy">{HOME.footer.privacy}</a>
            <a href="/external">{HOME.footer.external}</a>
            <a href="#contact">{HOME.nav.contact}</a>
            <a href={LAUNCH.companyUrl}>{HOME.footer.company}</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** Released chapters in a row from 第1章 (the page releases them in order). */
function releasedRun(): number {
  let n = 0;
  while (n < LAST15.chapters.length && youtubeId(LAST15.chapters[n]!.youtube)) n += 1;
  return n;
}

/** Dec 14 (Brian): make the free video lessons impossible to miss — a band right under the hero. */
export function VideoBanner() {
  const total = LAST15.chapters.length;
  const first = youtubeId(LAST15.chapters[0]?.youtube ?? '');
  const v = HOME.videos;
  return (
    <section className="hm-videos" id="videos">
      <div className="lp2-wrap">
        <a className="hm-thumb" href="/15" aria-label={v.cta}>
          {first ? <img src={`https://i.ytimg.com/vi/${first}/hqdefault.jpg`} alt={v.thumbAlt} width={480} height={360} loading="lazy" /> : null}
          <span className="play" aria-hidden="true">
            ▶
          </span>
        </a>
        <div className="text">
          <span className="badge">{v.badge}</span>
          <h2>{v.title}</h2>
          <p>{v.lead}</p>
          <p className="status">{v.status(releasedRun(), total)}</p>
          <a className="hm-video-cta" href="/15">
            ▶ {v.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Old links to the course page's sections on / (e.g. /#courses, /#access) now live on /lens. */
export const LENS_ANCHORS = /^#(courses|access|faq|trial|what|books)$/;
