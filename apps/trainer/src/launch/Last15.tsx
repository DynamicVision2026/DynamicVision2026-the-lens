// Dec 12 (Brian): the 最後の15分 series as the landing page's main feature (<Last15Feature />, top of /) and the
// readers' page /15: an email (sent to the つまずきマップ server) opens the 12 chapter video lessons.
import { useState, type CSSProperties, type FormEvent } from 'react';
import { rememberedSrc, track } from './analytics';
import { Footer, PAGE_VARS } from './Landing';
import { L15, LAST15, READER_GRADES, anyLast15Video, last15Unlocked, rememberLast15Unlock, youtubeId, type Last15Book } from './last15.config';

/** The book's cover: the image once added, else a typographic cover in the series' colours. */
function Cover({ book, n }: { book: Last15Book; n: number }) {
  if (book.cover) return <img className="l15-cover" src={book.cover} alt={book.title} width={300} height={424} loading="lazy" />;
  return (
    <div className={`l15-cover typo v${n}`} role="img" aria-label={book.title}>
      <span className="series">中学受験算数</span>
      <strong>
        最後の15分、
        <br />
        最初の一手。
      </strong>
      {n === 2 && <span className="vol">実践100題</span>}
      <span className="foot">{n === 1 ? '解説編・48題' : '黄金の下書きトレーニング帳'}</span>
    </div>
  );
}

function BookCard({ book, n }: { book: Last15Book; n: number }) {
  return (
    <article className="l15-book" data-book={book.id}>
      <Cover book={book} n={n} />
      <div className="body">
        <span className="kind">{book.kind}</span>
        <h3>{book.title}</h3>
        <p className="sub">{book.subtitle}</p>
        {book.price ? <p className="price">{L15.price(book.price)}</p> : null}
        {book.amazonUrl ? (
          <a className="l15-btn amazon" href={book.amazonUrl} target="_blank" rel="noopener" onClick={() => track({ name: 'book_click', params: { pass: book.id } })}>
            {L15.buy}
          </a>
        ) : (
          <span className="soon">{L15.soon}</span>
        )}
      </div>
    </article>
  );
}

/** The top of the landing page: the series, its two books, and the readers' way in to the videos. */
export function Last15Feature() {
  const live = LAST15.books.some((b) => b.amazonUrl);
  return (
    <section className="l15-feature" id="last15">
      <div className="lp2-wrap">
        <p className="kicker">
          {L15.kicker}
          <span className="badge">{live ? L15.liveBadge : L15.soonBadge}</span>
        </p>
        <h2>『{LAST15.series}』</h2>
        <p className="lead">{L15.lead}</p>
        <div className="l15-books">
          {LAST15.books.map((b, i) => (
            <BookCard key={b.id} book={b} n={i + 1} />
          ))}
        </div>
        <div className="l15-readers">
          <div>
            <strong>{L15.readersTitle}</strong>
            <p>{L15.readersBody}</p>
          </div>
          <a className="l15-btn main" href="/15">
            {L15.readersCta} →
          </a>
        </div>
      </div>
    </section>
  );
}

type FormState = 'idle' | 'sending' | 'bad' | 'failed' | 'busy';

/** POST the reader's email; true when stored. */
export async function sendReader(email: string, grade: string, fetcher: typeof fetch = fetch): Promise<'ok' | 'bad' | 'busy' | 'failed'> {
  try {
    const res = await fetcher(LAST15.readerApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, book: 'last15', ...(grade ? { grade } : {}), src: rememberedSrc() ?? undefined }),
    });
    if (res.ok) return 'ok';
    if (res.status === 400) return 'bad';
    if (res.status === 429) return 'busy';
    return 'failed';
  } catch {
    return 'failed';
  }
}

function Video({ id, title }: { id: string; title: string }) {
  const [on, setOn] = useState(false);
  if (on)
    return (
      <div className="l15-video">
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
    );
  return (
    <button
      type="button"
      className="l15-video thumb"
      style={{ '--thumb': `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` } as CSSProperties}
      onClick={() => {
        setOn(true);
        track({ name: 'last15_video', params: { video: id } });
      }}
    >
      <span className="play" aria-hidden="true">
        ▶
      </span>
      <span className="sr">{L15.play}</span>
    </button>
  );
}

/** /15: the readers' page. */
export function Last15Page({ send = sendReader }: { send?: typeof sendReader }) {
  const [unlocked, setUnlocked] = useState(last15Unlocked);
  const [email, setEmail] = useState('');
  const [grade, setGrade] = useState('');
  const [state, setState] = useState<FormState>('idle');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setState('bad');
    setState('sending');
    const r = await send(email.trim(), grade);
    if (r === 'ok') {
      rememberLast15Unlock();
      track({ name: 'reader_signup', params: { book: 'last15' } });
      setUnlocked(true);
      setState('idle');
    } else setState(r);
  }

  const message = state === 'bad' ? L15.badEmail : state === 'busy' ? L15.tooMany : state === 'failed' ? L15.failed : '';
  return (
    <div className="lp2 l15-page" style={PAGE_VARS}>
      <header className="lp2-wrap lp2-header">
        <a href="/" className="lp2-brand">
          <span>{L15.back}</span>
        </a>
      </header>
      <main>
        <section className="lp2-wrap lp2-section l15-head">
          <p className="eyebrow">{LAST15.series}</p>
          <h1>{L15.pageTitle}</h1>
          <p className="lead">{L15.pageLead}</p>
        </section>

        {!unlocked ? (
          <section className="lp2-wrap lp2-section">
            <form className="lp2-card big l15-form" onSubmit={submit} noValidate>
              <h2>{L15.formTitle}</h2>
              <label>
                <span>{L15.emailLabel}</span>
                <input type="email" name="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label>
                <span>{L15.gradeLabel}</span>
                <select name="grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  <option value="">{L15.gradeNone}</option>
                  {READER_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
              {message && (
                <p className="error" role="alert">
                  {message}
                </p>
              )}
              <button type="submit" className="l15-btn main" disabled={state === 'sending'}>
                {state === 'sending' ? L15.sending : L15.submit}
              </button>
              <p className="note">{L15.consent}</p>
            </form>
          </section>
        ) : null}

        <section className="lp2-wrap lp2-section" id="chapters">
          <h2>{L15.chaptersTitle}</h2>
          {!anyLast15Video() && <p className="note">{L15.pendingNote}</p>}
          <ol className={`l15-chapters${unlocked ? '' : ' locked'}`}>
            {LAST15.chapters.map((c, i) => {
              const id = youtubeId(c.youtube);
              const label = `${L15.chapter(i + 1)}${c.title ? `：${c.title}` : ''}`;
              return (
                <li key={i} className="lp2-card" data-ready={id ? 'yes' : 'no'}>
                  <div className="head">
                    <strong>{label}</strong>
                    {!id && <span className="pending">{L15.pending}</span>}
                  </div>
                  {unlocked && id && <Video id={id} title={label} />}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="lp2-wrap lp2-section last">
          <h2>{L15.booksTitle}</h2>
          <div className="l15-books on-light">
            {LAST15.books.map((b, i) => (
              <BookCard key={b.id} book={b} n={i + 1} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
