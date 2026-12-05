import { useEffect, useRef, useState } from 'react';
import {
  ArrowPathIcon, BookOpenIcon, CheckIcon, ChevronLeftIcon, ClipboardDocumentListIcon,
  SpeakerWaveIcon, XMarkIcon,
} from '@heroicons/react/24/outline';
import { cardLabel, generateQuestions } from '@/lib/import-material';
import audio from '@/content/audio.json';
import { speakDE } from '@/lib/speech';
import { shuffle } from '@/lib/shuffle';
import type { Grade } from '@/lib/storage';
import type { Card, Question, QuizResult, Topic } from '@/types';

const recordings: Record<string, string> = audio;
let activeClip: HTMLAudioElement | undefined;

export function Speaker({ text, label = 'Nghe phát âm' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'playing' | 'error'>('idle');
  const recorded = useRef<HTMLAudioElement>(null);
  const source = Object.hasOwn(recordings, text) ? recordings[text] : undefined;

  useEffect(() => {
    const clip = recorded.current;
    return () => {
      if (clip && activeClip === clip) {
        clip.pause();
        activeClip = undefined;
      }
    };
  }, [source]);

  async function play() {
    setState('playing');
    try {
      activeClip?.pause();
      if (recorded.current) {
        window.speechSynthesis?.cancel();
        activeClip = recorded.current;
        activeClip.currentTime = 0;
        await activeClip.play();
        return;
      }
      await speakDE(text);
      setState('idle');
    } catch {
      setState('error');
    }
  }

  return <div className="speaker">
    {source && <audio ref={recorded} src={source} preload="none"
      onEnded={() => setState('idle')} onPause={() => setState('idle')} />}
    <button type="button" className="button button-outline" onClick={() => void play()} disabled={state === 'playing'}>
      <SpeakerWaveIcon />{state === 'playing' ? 'Đang phát…' : label}
    </button>
    {state === 'error' && <p role="status" className="form-message">{source
      ? 'Chưa phát được âm thanh. Hãy thử lại.'
      : 'Trình duyệt chưa phát được giọng Đức. Hãy bật giọng tiếng Đức trong cài đặt thiết bị rồi thử lại.'}</p>}
  </div>;
}

function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  return <div className="meter">
    <label><span>{label}</span><span>{value}/{total}</span></label>
    <progress value={value} max={total} aria-label={label} />
  </div>;
}

type FlashProps = {
  cards: Card[];
  topic?: Topic;
  onReview: (id: string, grade: Grade) => Promise<void>;
};

export function Flashcards({ cards, topic, onReview }: FlashProps) {
  const [deck, setDeck] = useState(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const card = deck[index];
  const cardHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (index > 0) cardHeading.current?.focus();
  }, [index]);

  async function grade(value: Grade) {
    if (!card || working) return;
    setWorking(true);
    setError('');
    try {
      await onReview(card.id, value);
      setFlipped(false);
      setIndex(index + 1);
    } catch {
      setError('Chưa lưu được thẻ này. Hãy thử lại.');
    } finally {
      setWorking(false);
    }
  }

  if (!card) return <section className="panel empty-state" aria-live="polite">
    <span className="topic-icon tone-green"><CheckIcon /></span>
    <h2 tabIndex={-1} ref={cardHeading}>Đã học {deck.length} thẻ</h2>
    <p>Lịch ôn của từng thẻ đã được lưu.</p>
    <div className="button-row">
      {topic && (topic.questions.length > 0 || new Set(topic.cards.map((item) => item.vi)).size > 1) && <a className="button button-dark" href={'#chu-de/' + topic.id + '/quiz'}>Làm quiz</a>}
      <button className="button button-outline" onClick={() => {
        setDeck(topic?.cards ?? cards);
        setIndex(0);
        setFlipped(false);
      }}><ArrowPathIcon /> Học lại</button>
    </div>
  </section>;

  return <section className="practice">
    <Meter value={index + 1} total={deck.length} label="Flashcard" />
    <article className="panel flashcard" key={card.id}>
      <div className="flash-languages">TIẾNG ĐỨC <span aria-hidden="true">/</span> TIẾNG VIỆT</div>
      <h2 tabIndex={-1} ref={cardHeading} lang="de">{card.article && <span>{card.article} </span>}{card.de}</h2>
      <Speaker text={cardLabel(card)} />
      <div id="card-answer" className="flash-answer" hidden={!flipped}>
        <strong>{card.vi}</strong>
        {card.plural && <p>Số nhiều <span lang="de">die {card.plural.replace(/^die\s+/i, '')}</span></p>}
        {card.example && <div className="flash-example"><p lang="de">{card.example}</p>{card.translation && <p>{card.translation}</p>}<Speaker text={card.example} label="Nghe câu ví dụ" /></div>}
        {card.sourcePage && <p>Trang {card.sourcePage} của tài liệu nguồn</p>}
      </div>
      <button className={'button ' + (flipped ? 'button-outline' : 'button-dark')} aria-expanded={flipped} aria-controls="card-answer" onClick={() => setFlipped(!flipped)}>
        {flipped ? 'Ẩn nghĩa' : 'Lật thẻ'}
      </button>
    </article>
    {flipped && <div className="grading" aria-label="Đánh giá mức độ ghi nhớ">
      <button className="button button-outline grade-miss" disabled={working} onClick={() => void grade('miss')}>Chưa nhớ</button>
      <button className="button button-outline" disabled={working} onClick={() => void grade('good')}>Đã nhớ</button>
      <button className="button button-dark" disabled={working} onClick={() => void grade('easy')}>Rất dễ</button>
    </div>}
    {error && <p role="alert" className="form-message">{error}</p>}
  </section>;
}

type QuizProps = {
  topic: Topic;
  best?: QuizResult;
  onScore: (id: string, score: number, total: number) => Promise<void>;
};

function questionsFor(topic: Topic) {
  return topic.questions.length
    ? topic.questions.map((question) => ({ ...question, options: shuffle(question.options) }))
    : generateQuestions(topic.cards);
}

export function Quiz({ topic, best, onScore }: QuizProps) {
  const [questions, setQuestions] = useState<Question[]>(() => questionsFor(topic));
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const question = questions[index];
  const quizHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (index > 0) quizHeading.current?.focus();
  }, [index]);

  async function next() {
    if (!checked || working) return;
    setError('');
    if (index + 1 === questions.length) {
      setWorking(true);
      try {
        await onScore(topic.id, score, questions.length);
      } catch {
        setError('Chưa lưu được kết quả. Hãy thử lại.');
        return;
      } finally {
        setWorking(false);
      }
    }
    setIndex(index + 1);
    setChoice('');
    setChecked(false);
  }

  if (!questions.length) return <section className="panel empty-state">
    <h2>Cần ít nhất hai nghĩa khác nhau</h2>
    <p>Bộ thẻ này đã sẵn sàng để luyện flashcard.</p>
    <a className="button button-dark" href={'#chu-de/' + topic.id + '/the'}>Mở flashcard</a>
  </section>;

  if (!question) return <section className="panel empty-state" aria-live="polite">
    <span className="topic-icon tone-rose"><ClipboardDocumentListIcon /></span>
    <h2 tabIndex={-1} ref={quizHeading}>Kết quả {score}/{questions.length}</h2>
    <p>{score / questions.length >= 0.75 ? 'Bạn đã hoàn thành chủ đề này.' : 'Bạn có thể ôn lại thẻ và thử quiz lần nữa.'}</p>
    {best && <p>Điểm tốt nhất {best.score}/{best.total}</p>}
    <div className="button-row">
      <button className="button button-dark" onClick={() => {
        setQuestions(questionsFor(topic));
        setIndex(0);
        setScore(0);
      }}><ArrowPathIcon /> Làm lại</button>
      <a className="button button-outline" href={'#chu-de/' + topic.id}>Về chủ đề</a>
    </div>
  </section>;

  return <section className="practice">
    <Meter value={index + 1} total={questions.length} label="Bài quiz" />
    <article className="panel quiz-card" key={index}>
      <h2 tabIndex={-1} ref={quizHeading}>{question.prompt}</h2>
      {question.audio && <Speaker text={question.audio} label="Nghe câu hỏi" />}
      <fieldset disabled={checked}>
        <legend className="sr-only">Chọn một đáp án</legend>
        {question.options.map((option, order) => {
          const correct = checked && option === question.answer;
          const wrong = checked && option === choice && !correct;
          return <label key={option} className={'quiz-option' + (choice === option ? ' selected' : '') + (correct ? ' correct' : '') + (wrong ? ' wrong' : '')}>
            <input type="radio" name="answer" value={option} checked={choice === option} onChange={() => setChoice(option)} />
            <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + order)}</span>
            <span>{option}</span>
            {correct && <CheckIcon aria-label="Đáp án đúng" />}
            {wrong && <XMarkIcon aria-label="Đáp án sai" />}
          </label>;
        })}
      </fieldset>
      {checked && <p role="status" className={'quiz-feedback ' + (choice === question.answer ? 'feedback-good' : 'feedback-miss')}>
        <strong>{choice === question.answer ? 'Chính xác! ' : 'Đáp án đúng là ' + question.answer + '. '}</strong>{question.explanation}
      </p>}
      <div className="quiz-actions">
        {checked
          ? <button type="button" className="button button-dark" disabled={working} onClick={() => void next()}>{index + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
          : <button type="button" className="button button-dark" disabled={!choice} onClick={() => {
              setChecked(true);
              if (choice === question.answer) setScore(score + 1);
            }}>Kiểm tra</button>}
      </div>
      {error && <p role="alert" className="form-message">{error}</p>}
    </article>
  </section>;
}

export function TopicView({ topic, learned, best }: { topic: Topic; learned: number; best?: QuizResult }) {
  const availableQuiz = Boolean(topic.questions.length || new Set(topic.cards.map((card) => card.vi)).size > 1);
  return <>
    <section className="topic-tools">
      <article className="panel activity-card">
        <span className="topic-icon tone-rose"><BookOpenIcon /></span>
        <h2>Flashcard</h2>
        <p>Nghe từ, lật thẻ xem nghĩa và tự đánh giá mức độ ghi nhớ.</p>
        <Meter value={learned} total={topic.cards.length} label="Thẻ đã học" />
        <a className="button button-dark" href={'#chu-de/' + topic.id + '/the'}>Học flashcard</a>
      </article>
      <article className="panel activity-card">
        <span className="topic-icon tone-blue"><ClipboardDocumentListIcon /></span>
        <h2>Quiz</h2>
        <p>{availableQuiz ? 'Kiểm tra cách hiểu từ và mẫu câu vừa học.' : 'Cần ít nhất hai nghĩa khác nhau để tạo quiz.'}</p>
        <p>{best ? 'Điểm tốt nhất ' + best.score + '/' + best.total : 'Chưa có kết quả'}</p>
        {availableQuiz && <a className="button button-dark" href={'#chu-de/' + topic.id + '/quiz'}>Làm quiz</a>}
      </article>
    </section>
    <section className="panel vocabulary">
      <h2>Từ và mẫu câu</h2>
      <ul>{topic.cards.map((card) => <li key={card.id}>
        <div><strong lang="de">{cardLabel(card)}</strong><p>{card.vi}</p></div>
        <Speaker text={cardLabel(card)} />
      </li>)}</ul>
    </section>
  </>;
}

export function BackLink({ href, children }: { href: string; children: string }) {
  return <a className="back-link" href={href}><ChevronLeftIcon />{children}</a>;
}
