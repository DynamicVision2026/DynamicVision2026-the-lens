import { z } from "zod";
import { normalizeSrc } from "../src/lib/attribution";

/**
 * Book readers' signups (Dec 12, Brian): the 『中学受験算数 最後の15分、最初の一手。』 series on Amazon sends its
 * readers to lens.beyondculture.ai/15, where an email unlocks the chapter videos. The 視点レンズ site has no
 * server, so its form posts here (CORS, allowed origins only). Kept in their own list, apart from the
 * つまずきマップ waitlist; the founder downloads it from /admin (readers.csv).
 */
export const READER_BOOKS = ["last15", "last15-hs"] as const;
/** The form's 学年 choices (optional). */
export const READER_GRADES = ["小3以下", "小4", "小5", "小6", "中学生以上", "中1", "中2", "中3", "高校生以上", "保護者・先生"] as const;

export const ReaderSchema = z.object({
  email: z.string().trim().min(1).max(254).email(),
  book: z.enum(READER_BOOKS),
  grade: z.enum(READER_GRADES).optional(),
  /** `?src=` the reader arrived with (book = the QR code). */
  src: z.preprocess(normalizeSrc, z.enum(["yt", "x", "tiktok", "survey", "book", "other", "direct"])),
});
export type ReaderEntry = z.infer<typeof ReaderSchema>;

/** Sites allowed to post a reader signup (the 視点レンズ site; READER_ORIGINS adds more, comma-separated). */
export const READER_ORIGINS_DEFAULT = ["https://lens.beyondculture.ai"];
