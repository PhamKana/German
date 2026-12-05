import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/montserrat';
import '@fontsource-variable/lora/wght-italic.css';
import '@fontsource/google-sans/latin-500.css';
import '@fontsource/google-sans/vietnamese-500.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Deutsch A1–A2 · Học tiếng Đức',
  description: 'Lộ trình tiếng Đức A1–A2 bằng tiếng Việt. Học qua tình huống, luyện nghe nói và ôn từ bằng flashcard.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}

