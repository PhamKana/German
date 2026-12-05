'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRightIcon,
  BookOpenIcon,
  MapIcon,
  ChatBubbleLeftRightIcon,
  PencilSquareIcon,
  MusicalNoteIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import content from '@/content/m01.json';
import map from '@/content/roadmap.json';
import milestones from '@/content/milestones.json';
import {
  begin,
  dueItems,
  empty,
  lessonFor,
  practice,
  practiceFor,
  skills,
  tasks,
  type Attempt,
  type Study,
} from '@/lib/journey';
import { LessonRunner } from './LessonRunner';

const key = 'deutsch.journey.m01.v1';
const icons = [MusicalNoteIcon, PencilSquareIcon, ChatBubbleLeftRightIcon];
const go = (page: string) => {
  window.location.hash = page;
};
export function Journey({
  section,
  id,
  flashDue = 0,
}: {
  section: string;
  id?: string;
  flashDue?: number;
}) {
  const [study, setStudy] = useState<Study>(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setStudy(JSON.parse(raw));
    } catch {
      setError(true);
    }
    setReady(true);
    function refresh(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return;
      try {
        setStudy(event.newValue ? JSON.parse(event.newValue) : empty);
      } catch {
        setError(true);
      }
    }
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);
  function save(next: Study) {
    try {
      const current = localStorage.getItem(key);
      if (current && current !== JSON.stringify(study)) {
        setStudy(JSON.parse(current));
        return false;
      }
      localStorage.setItem(key, JSON.stringify(next));
      setStudy(next);
      return true;
    } catch {
      setError(true);
      return false;
    }
  }
  function start(mode: Attempt['mode'], target?: string) {
    if (!study.session && !save(begin(study, mode, target))) return;
    go('bai-hoc');
  }
  const passed = Object.keys(study.evidence).length,
    due = dueItems(study),
    active = study.session;
  const hasStarted = !!active || study.history.length > 0;
  const nextMode = due.length
    ? 'review'
    : study.next >= practice.length || study.count
      ? 'test'
      : 'practice';
  function next() {
    if (!active && !due.length && flashDue) {
      go('on-tap/luyen');
      return;
    }
    start(nextMode);
  }
  const button = (label: string, fn: () => void) => (
    <button className="button button-dark" onClick={fn}>
      {label}
      <ArrowRightIcon />
    </button>
  );
  const resultLink = (
    <a className="text-link" href="#tien-do">
      Xem kết quả từng kỹ năng <ArrowRightIcon />
    </a>
  );
  if (!ready) return <p role="status">Đang mở lộ trình…</p>;
  if (error)
    return (
      <p role="alert">
        Chưa đọc hoặc lưu được tiến độ. Kiểm tra quyền lưu trữ của trang rồi tải
        lại.
      </p>
    );
  if (section === 'bai-hoc' && active)
    return <LessonRunner study={study} save={save} />;
  if (section === 'tien-do')
    return (
      <div className="journey-narrow">
        <a href="#hom-nay" className="text-link">
          ← Hôm nay
        </a>
        <small className="folio">M01 · KẾT QUẢ</small>
        <h1>
          {passed === 5 ? 'Hoàn thành Ngày đầu đến lớp' : 'Minh chứng của bạn'}
        </h1>
        <p>{passed}/5 kỹ năng đã đạt trong nhiệm vụ cuối M01.</p>
        {content.goals.map((g, i) => {
          const results = study.history.filter(
              (r) => r.set && tasks[r.task].goal === g.id,
            ),
            r = study.evidence[g.id] ?? results.at(-1);
          return (
            <article className="folio-card" key={g.id}>
              <small className="folio">
                {skills[i]} ·{' '}
                {r?.passed
                  ? 'Đạt'
                  : r?.answer.skipped
                    ? 'Để sau'
                    : r
                      ? 'Cần luyện thêm'
                      : 'Chưa đánh giá'}
              </small>
              <h3>{g.vi}</h3>
              {r && (
                <>
                  <p>
                    {r.task} · Bộ {r.set} · {results.length} lượt · {r.source}
                    {r.answer.aid ? ' · Đã dùng bản chép' : ''}
                  </p>
                  {r.answer.values.length > 0 && (
                    <p>
                      Câu trả lời ·{' '}
                      <strong lang="de">{r.answer.values.join(' · ')}</strong>
                    </p>
                  )}
                  {tasks[r.task].criteria_vi?.map((criterion, i) => (
                    <p key={criterion}>
                      {r.answer.checks?.[i] ? 'Đạt' : 'Cần luyện'} · {criterion}
                    </p>
                  ))}
                  <p>{tasks[r.task].feedback_vi}</p>
                </>
              )}
              {!r?.passed && (
                <button
                  className="text-link"
                  onClick={() => start('repair', practiceFor(g.id))}
                >
                  {active
                    ? 'Tiếp tục bài đang dở'
                    : 'Luyện ' + skills[i].toLowerCase()}{' '}
                  →
                </button>
              )}
            </article>
          );
        })}
        {passed < 5 ? (
          button(
            active
              ? 'Tiếp tục bài đang dở'
              : study.count
                ? 'Kiểm tra lại kỹ năng còn thiếu'
                : 'Làm nhiệm vụ cuối',
            () => start('test'),
          )
        ) : (
          <a className="button button-dark" href="#lo-trinh/M02">
            Xem đề cương M02
          </a>
        )}
      </div>
    );
  if (section === 'lo-trinh')
    return (
      <div className="journey-narrow map-page">
        <small className="folio">A1 → A2</small>
        <h1>Bản đồ lộ trình</h1>
        <p>
          12 tình huống từ ngày đầu đến lớp đến khi tự tổ chức một chuyến đi.
        </p>
        {['A1', 'A2'].map((level, k) => (
          <section key={level}>
            <h2 className="map-level">
              {level}{' '}
              <span>{k ? 'Xử lý thay đổi' : 'Giao tiếp hằng ngày'}</span>
            </h2>
            {map.slice(k * 6, k * 6 + 6).map((m) => (
              <details
                className="folio-card map-item"
                key={m.id + id}
                open={m.id === id || undefined}
              >
                <summary>
                  <b>{m.id}</b>
                  <strong>{m.title}</strong>
                  <span>
                    {m.id === 'M01'
                      ? passed === 5
                        ? 'Đã đạt'
                        : 'Có bài học'
                      : 'Xem đề cương'}
                  </span>
                </summary>
                <dl>
                  {[
                    ['Đầu vào', m.entry],
                    ['Các bước', m.steps],
                    ['Trọng tâm', m.language],
                    ['Nhiệm vụ cuối', m.goal],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                {(m.id === 'M06' || m.id === 'M12') && (
                  <dl>
                    {milestones.map((row) => (
                      <div key={row.skill}>
                        <dt>{row.skill}</dt>
                        <dd>{m.id === 'M06' ? row.a1 : row.a2}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {m.id === 'M01' && (
                  <a className="text-link" href="#hom-nay">
                    Mở Ngày đầu đến lớp →
                  </a>
                )}
              </details>
            ))}
          </section>
        ))}
      </div>
    );
  if (section === 'on-tap')
    return (
      <div className="folio-card recall-summary">
        <small className="folio">NGÀY ĐẦU ĐẾN LỚP</small>
        <h2>Ôn theo tình huống</h2>
        <p>
          {due.length
            ? due.length + ' hoạt động đến hạn.'
            : Object.keys(study.queue).length
              ? 'Ngày ôn tiếp theo: ' +
                new Date(
                  Math.min(...Object.values(study.queue).map((q) => q.due)),
                ).toLocaleDateString('vi-VN')
              : 'Các hoạt động cần luyện lại sẽ xuất hiện ở đây.'}
        </p>
        {due.length > 0 &&
          button(active ? 'Tiếp tục bài đang dở' : 'Bắt đầu ôn', () =>
            start('review'),
          )}
      </div>
    );
  const currentTitle = active
    ? lessonFor(active.items[active.index]).title
    : lessonFor(practice[study.next]?.id).title;
  const action = active
    ? 'Tiếp tục bài đang dở'
    : due.length
      ? 'Ôn tình huống đến hạn'
      : flashDue
        ? 'Ôn thẻ đến hạn'
        : passed === 5
          ? 'Xem kết quả'
          : nextMode === 'test'
            ? 'Làm nhiệm vụ cuối'
            : hasStarted
              ? 'Học tiếp'
              : 'Bắt đầu từ đầu';
  return (
    <div className="journal">
      <div className="journal-head">
        <div>
          <small className="folio">SỔ TAY TIẾNG ĐỨC</small>
          <h1>Hôm nay</h1>
        </div>
        <a className="map-shortcut" href="#lo-trinh">
          <MapIcon /> Bản đồ A1–A2
        </a>
      </div>
      <section className="journal-cover">
        <div className="cover-copy">
          <small className="folio">
            MÔ-ĐUN 01 <span> / </span> A1
          </small>
          <h2>
            Ngày đầu
            <br />
            <em>đến lớp.</em>
          </h2>
          <p>
            Chào một người bạn mới, nghe họ giới thiệu và hỏi lại tên bằng tiếng
            Đức.
          </p>
          {button(action, () =>
            passed === 5 && !active && !due.length && !flashDue
              ? go('tien-do')
              : next(),
          )}
          {!hasStarted && (
            <button className="placement-link" onClick={() => start('test')}>
              Đã học? Thử sức đầu vào →
            </button>
          )}
        </div>
        <div className="cover-photo" role="img" aria-label="Quang cảnh Berlin">
          <span>Berlin, Deutschland</span>
        </div>
      </section>
      <div className="journal-columns">
        <section>
          <div className="journal-section">
            <h2>Ba bài học đầu tiên</h2>
            <BookOpenIcon />
          </div>
          {content.lessons.map((l, i) => {
            const Icon = icons[i],
              done =
                l.activities.every(
                  (t) => practice.findIndex((p) => p.id === t.id) < study.next,
                ) &&
                (i < 2 || passed === 5);
            return (
              <div className="lesson-line" key={l.id}>
                <span className={'lesson-symbol sym-' + i}>
                  <Icon />
                </span>
                <div>
                  <small className="folio">
                    BÀI 0{i + 1} · {l.minutes} PHÚT
                  </small>
                  <h3>{l.title}</h3>
                </div>
                {done && <CheckCircleIcon aria-label="Đã hoàn thành" />}
              </div>
            );
          })}
          <a className="text-link" href="#tu-vung">
            Luyện thêm với flashcard Deutsch Karten →
          </a>
        </section>
        <aside>
          <div className="folio-card">
            <small className="folio">TIẾN ĐỘ M01</small>
            <h2>
              {passed}
              <span className="denom"> / 5 kỹ năng</span>
            </h2>
            <div className="skill-ticks">
              {content.goals.map((g) => (
                <span
                  key={g.id}
                  className={study.evidence[g.id] ? 'filled' : ''}
                />
              ))}
            </div>
            {resultLink}
          </div>
          <details className="folio-card schedule">
            <summary>
              Lịch học · {study.days} buổi × {study.minutes} phút
            </summary>
            <label>
              Buổi mỗi tuần
              <select
                value={study.days}
                onChange={(e) => save({ ...study, days: +e.target.value })}
              >
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Phút mỗi buổi
              <select
                value={study.minutes}
                onChange={(e) => save({ ...study, minutes: +e.target.value })}
              >
                {[10, 15, 20, 30, 45, 60].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </details>
          <p className="storage-note">
            Tiến độ được lưu trên trình duyệt này.
            {active ? ' Bài đang dở: ' + currentTitle + '.' : ''}
          </p>
        </aside>
      </div>
    </div>
  );
}
