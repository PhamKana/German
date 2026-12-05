import { BookOpenIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import words from '@/content/karten.json';
import type { Topic, Card, ProgressMap } from '@/types';

export const karten: Topic[] = ['A1', 'A2'].map((level) => ({
  id: 'karten-' + level.toLowerCase(),
  title: 'Từ vựng ' + level,
  german: 'Deutsch Karten',
  description:
    'Những từ thường gặp trong các tình huống của lộ trình, xếp theo thứ tự trong Deutsch Karten.',
  cards: words
    .filter((w) => w.level === level)
    .map((w) => ({
      ...w,
      id: 'karten-' + w.id,
      article: (w.article || undefined) as Card['article'],
    })),
  questions: [],
}));
export function Vocabulary({
  topics,
  cards,
}: {
  topics: Topic[];
  cards: ProgressMap;
}) {
  return (
    <div className="journey-narrow">
      <small className="folio">FLASHCARD · ĐỨC / VIỆT</small>
      <h1>Sổ từ vựng</h1>
      <p>Lật thẻ, nghe phát âm và đánh dấu những từ cần gặp lại.</p>
      <h2>Deutsch Karten</h2>
      <p>
        Tuyển chọn từ A1–A2 theo thứ tự của bộ dữ liệu{' '}
        <a
          className="text-link"
          href="https://github.com/hasharmujahid/deutsch-karten"
        >
          Deutsch Karten ↗
        </a>
        .
      </p>
      {topics.map((t, i) => (
        <div key={t.id}>
          {i === karten.length && (
            <h2 className="map-level">Các bộ thẻ khác</h2>
          )}
          <a className="topic-row" href={'#chu-de/' + t.id}>
            <span className="lesson-symbol sym-1">
              <BookOpenIcon />
            </span>
            <div>
              <h3>{t.title}</h3>
              <small>
                {t.cards.filter((c) => cards[c.id]).length}/{t.cards.length} thẻ
                đã học
              </small>
            </div>
            <ChevronRightIcon />
          </a>
        </div>
      ))}
    </div>
  );
}
