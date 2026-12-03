import type { Metadata } from 'next';
import { Montserrat, Playfair_Display } from 'next/font/google';
import Link from 'next/link';

import '@/styles/globals.scss';

import styles from './global-not-found.module.scss';

const body = Montserrat({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-body',
});
const heading = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-heading',
});

export const metadata: Metadata = {
  title: 'Không tìm thấy trang | Page not found | AA Design',
};

// Root layouts live under app/[locale], so this page renders outside them and
// cannot know the language: it speaks both. Next adds noindex and status 404.
export default function GlobalNotFound() {
  return (
    <html lang="vi" className={`${body.variable} ${heading.variable}`}>
      <body>
        <main className={styles.notFound}>
          <Link href="/" className={styles.logo}>
            AA Design
          </Link>
          <span className={styles.code}>404</span>
          <h1>Không tìm thấy trang</h1>
          <p>
            Trang bạn tìm có thể đã được đổi địa chỉ. Hãy xem các dự án của AA
            Design hoặc quay về trang chủ.
          </p>
          <div className={styles.actions}>
            <Link href="/construction" className={styles.primary}>
              Xem dự án
            </Link>
            <Link href="/" className={styles.link}>
              Về trang chủ
            </Link>
          </div>
          <div lang="en" className={styles.english}>
            <h2>Page not found</h2>
            <p>The page you are looking for may have moved.</p>
            <div className={styles.actions}>
              <Link href="/en/construction" className={styles.link}>
                View projects
              </Link>
              <Link href="/en" className={styles.link}>
                Back to home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
