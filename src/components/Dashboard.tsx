import {
  AcademicCapIcon, ArrowUpTrayIcon, BookOpenIcon, ChatBubbleLeftRightIcon,
  CheckIcon, ChevronRightIcon, HashtagIcon, QueueListIcon, ShoppingBagIcon,
  UserCircleIcon, UsersIcon,
} from '@heroicons/react/24/outline';
import { course } from '@/content/course';
import { isDue } from '@/lib/leitner';
import type { ProgressMap, QuizResult, Topic } from '@/types';

const topicIcons = [ChatBubbleLeftRightIcon, UserCircleIcon, HashtagIcon, UsersIcon, ShoppingBagIcon];
const tones = ['rose', 'blue', 'gold', 'green', 'lavender'];

interface Props {
  cards: ProgressMap;
  quizzes: Record<string, QuizResult>;
  topics: Topic[];
}

export function topicDone(topic: Topic, quizzes: Record<string, QuizResult>) {
  const best = quizzes[topic.id];
  return Boolean(best && best.score / best.total >= 0.75);
}

export function Dashboard({ cards, quizzes, topics }: Props) {
  const allCards = topics.flatMap((topic) => topic.cards);
  const due = allCards.filter((card) => cards[card.id] && isDue(cards[card.id])).length;
  const reviewed = course.flatMap((topic) => topic.cards).filter((card) => cards[card.id]).length;
  const passed = course.filter((topic) => topicDone(topic, quizzes)).length;
  const percent = Math.round(passed / course.length * 100);
  const next = course.find((topic) => !topicDone(topic, quizzes)) ?? course[0];
  const started = Boolean(reviewed || passed);
  const totalCards = course.reduce((total, topic) => total + topic.cards.length, 0);

  return <>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-visual" aria-hidden="true" />
      <div className="hero-content">
        <div className="hero-eyebrow"><span>A1</span> KHÓA HỌC TIẾNG ĐỨC</div>
        <h1 id="hero-title">Học tiếng Đức,<br /><em>từng bước một.</em></h1>
        <p>Làm quen với tiếng Đức qua những chủ đề gần gũi. Học từ mới, nghe phát âm và luyện tập mỗi ngày.</p>
        <a className="button button-light" href={'#chu-de/' + next.id}>
          <BookOpenIcon />{started ? 'Tiếp tục học' : 'Bắt đầu học'}
        </a>
      </div>
      <div className="hero-caption" aria-hidden="true">BERLIN, DEUTSCHLAND</div>
    </section>

    <div className="dashboard-grid">
      <section aria-labelledby="path-title" className="path">
        <div className="section-title">
          <div>
            <h2 id="path-title">Lộ trình A1</h2>
            <p>5 chủ đề tiếng Đức cho người mới bắt đầu</p>
          </div>
          <span className="path-count">{passed}/{course.length} hoàn thành</span>
        </div>
        <ol className="topic-list">
          {course.map((topic, index) => {
            const Icon = topicIcons[index];
            const learned = topic.cards.filter((card) => cards[card.id]).length;
            const done = topicDone(topic, quizzes);
            const active = topic.id === next.id && passed < course.length;
            return <li key={topic.id}>
              <a className={'topic-row' + (active ? ' topic-current' : '')} href={'#chu-de/' + topic.id}>
                <span className={'topic-icon tone-' + tones[index]}><Icon aria-hidden="true" /></span>
                <span className="topic-body">
                  <span className="topic-meta">BÀI {index + 1} <span aria-hidden="true">·</span> <span lang="de">{topic.german}</span></span>
                  <strong>{topic.title}</strong>
                  <span className="topic-description">{topic.description}</span>
                </span>
                <span className="topic-end">
                  {done ? <span className="done-mark"><CheckIcon /> <span>Hoàn thành</span></span>
                    : <span className="topic-size">{learned ? learned + '/' : ''}{topic.cards.length} thẻ</span>}
                  <ChevronRightIcon aria-hidden="true" />
                </span>
              </a>
            </li>;
          })}
        </ol>
      </section>

      <aside className="dashboard-side" aria-label="Thông tin học tập">
        <section className="panel tracker" aria-labelledby="progress-title">
          <div className="side-heading"><span className="small-icon tone-rose"><AcademicCapIcon /></span><h2 id="progress-title">Tiến độ của bạn</h2></div>
          <div className="progress-summary">
            <div className="progress-ring" style={{ background: 'conic-gradient(var(--rose) ' + percent + '%, #f2e9ed 0)' }}>
              <span>{percent}%</span>
            </div>
            <div><strong>{passed}/{course.length} chủ đề</strong><p>Đã hoàn thành</p></div>
          </div>
          <div className="progress-details">
            <div><BookOpenIcon /><span>Thẻ đã học</span><strong>{reviewed}/{totalCards}</strong></div>
            <div><QueueListIcon /><span>Thẻ đến lịch ôn</span><strong>{due}</strong></div>
          </div>
          <a className="button button-outline wide" href="#on-tap">Mở ôn tập</a>
        </section>
        <section className="panel library-teaser" aria-labelledby="library-title">
          <div className="side-heading"><span className="small-icon tone-blue"><ArrowUpTrayIcon /></span><h2 id="library-title">Học với tài liệu riêng</h2></div>
          <p>Thêm tài liệu để đọc lại hoặc tạo bộ flashcard của bạn.</p>
          <a href="#tai-lieu" className="text-link">Mở thư viện <ChevronRightIcon /></a>
        </section>
      </aside>
    </div>
  </>;
}
