'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content/m01.json';
import {
  blank,
  correct,
  matches,
  lessonFor,
  record,
  tasks,
  type Answer,
  type Attempt,
  type Study,
} from '@/lib/journey';

function Recorder() {
  const [url, setUrl] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null),
    live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      const r = recorder.current;
      if (r?.state === 'recording') r.stop();
      r?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function toggle() {
    if (recorder.current?.state === 'recording') {
      recorder.current.stop();
      return;
    }
    setBusy(true);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!live.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = new MediaRecorder(stream);
      recorder.current = r;
      const parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (live.current) {
          setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType })));
          setBusy(false);
        }
      };
      r.start();
      setError('');
      setBusy(false);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setBusy(false);
      setError(
        'Chưa mở được micrô. Bạn có thể nói thành tiếng rồi tự đánh giá.',
      );
    }
  }
  return (
    <div>
      <button
        className="button button-outline"
        onClick={toggle}
        disabled={busy}
      >
        {recorder.current?.state === 'recording'
          ? 'Dừng ghi'
          : 'Ghi âm để nghe lại'}
      </button>
      {url && <audio controls src={url} />}
      <p role="status">{error}</p>
    </div>
  );
}

export function LessonRunner({
  study,
  save,
}: {
  study: Study;
  save: (next: Study) => boolean;
}) {
  const run = study.session!,
    id = run.items[run.index],
    task = tasks[id],
    answer = run.answers[id] ?? blank();
  const test = run.mode === 'test',
    check = run.stage === 'check',
    lesson = lessonFor(id),
    last = run.index === run.items.length - 1;
  const speech = ['speak_self', 'dialogue_self'].includes(task.type);
  const audio = content.audio.find((a) => a.id === task.audio);
  const [failedClip, setFailedClip] = useState(''),
    [retry, setRetry] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [id, run.stage]);
  const change = (delta: Partial<Answer>) =>
    save({
      ...study,
      session: {
        ...run,
        answers: { ...run.answers, [id]: { ...answer, ...delta } },
      },
    });
  function submit(skip = false) {
    const answers = { ...run.answers, [id]: { ...answer, skipped: skip } };
    const next: Attempt = {
      ...run,
      answers,
      index: test && !last ? run.index + 1 : test ? 0 : run.index,
      stage: test && !last ? 'answer' : 'check',
    };
    const graded =
      !test && (!task.criteria_vi || skip) ? record(study, next, id) : study;
    save({ ...graded, session: next });
  }
  function advance(repeat = false) {
    const graded = { ...record(study, run, id) };
    if (repeat) {
      save({
        ...graded,
        session: {
          ...run,
          id: crypto.randomUUID(),
          answers: { ...run.answers, [id]: blank() },
          stage: 'answer',
        },
      });
      return;
    }
    if (run.mode === 'practice') graded.next++;
    if (!last) {
      save({
        ...graded,
        session: {
          ...run,
          index: run.index + 1,
          stage: test ? 'check' : 'answer',
        },
      });
      return;
    }
    const done = {
      ...graded,
      count: graded.count + (test ? 1 : 0),
      session: undefined,
    };
    if (save(done))
      window.location.hash =
        test || run.mode === 'repair' ? 'tien-do' : 'hom-nay';
  }
  const fields = task.fields ?? [{ label: 'Câu trả lời' }];
  const canSubmit =
    (!audio || answer.heard || answer.aid) &&
    (speech || fields.every((_, i) => answer.values[i]?.trim()));
  return (
    <div className="journey-narrow runner">
      <a className="text-link" href="#hom-nay">
        ← Hôm nay
      </a>
      <small className="folio">
        M01 ·{' '}
        {test
          ? 'NHIỆM VỤ CUỐI · BỘ ' + run.set
          : run.mode === 'review'
            ? 'ÔN ĐẾN HẠN'
            : lesson.title}
      </small>
      <div className="journal-section">
        <h1>
          {check ? 'Đối chiếu' : 'Hoạt động'} {run.index + 1}/{run.items.length}
        </h1>
      </div>
      {test && study.count >= 2 && <p>Kiểm tra lại trên dữ liệu đã gặp.</p>}
      <progress
        value={run.index + 1}
        max={run.items.length}
        aria-label="Vị trí trong bài"
      />
      <section className="folio-card task-card" key={id + run.stage}>
        <h2 tabIndex={-1} ref={title}>
          {run.mode === 'review' && id === 'T02'
            ? 'Hoàn thành câu giới thiệu tên của Lan.'
            : task.instruction_vi}
        </h2>
        {!check && run.mode === 'practice' && (
          <details>
            <summary>Hướng dẫn và ví dụ</summary>
            <p>{lesson.guide_vi}</p>
            {lesson.examples.map(([de, vi]) => (
              <p key={de}>
                <strong lang="de">{de}</strong> · {vi}
              </p>
            ))}
          </details>
        )}
        {(task.de || task.partner_de) && (
          <blockquote lang="de">{task.de || task.partner_de}</blockquote>
        )}
        {!check && (
          <>
            {audio && (
              <>
                <audio
                  key={id + retry}
                  controls
                  preload="metadata"
                  src={'/audio/' + audio.id + '.wav'}
                  onEnded={() => change({ heard: true })}
                  onError={() => setFailedClip(id)}
                />
                {failedClip === id && (
                  <button
                    className="text-link"
                    onClick={() => {
                      setFailedClip('');
                      setRetry(retry + 1);
                    }}
                  >
                    Âm thanh lỗi · Thử lại
                  </button>
                )}
                {answer.aid ? (
                  <blockquote lang="de">{audio.script_de}</blockquote>
                ) : (
                  <button
                    className="text-link"
                    onClick={() => change({ aid: true })}
                  >
                    Đọc bản chép (lượt có hỗ trợ)
                  </button>
                )}
              </>
            )}
            {task.options?.length ? (
              <div className="task-options">
                {task.options.map((v) => (
                  <button
                    key={v}
                    className="button button-outline"
                    aria-pressed={answer.values[0] === v}
                    lang="de"
                    onClick={() => change({ values: [v] })}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : speech ? (
              <Recorder />
            ) : (
              fields.map((f, i) => (
                <label key={i}>
                  {f.label}
                  <textarea
                    rows={task.type === 'write_self' ? 3 : 1}
                    lang="de"
                    value={answer.values[i] ?? ''}
                    onChange={(e) => {
                      const values = [...answer.values];
                      values[i] = e.target.value;
                      change({ values });
                    }}
                  />
                </label>
              ))
            )}
            <button
              className="button button-dark"
              disabled={!canSubmit}
              onClick={() => submit()}
            >
              {speech
                ? 'Tôi đã nói thành tiếng'
                : test
                  ? last
                    ? 'Nộp bộ câu trả lời'
                    : 'Lưu và tiếp tục'
                  : 'Kiểm tra'}
            </button>
            {(speech || audio || run.mode === 'review') && (
              <button className="text-link" onClick={() => submit(true)}>
                {run.mode === 'review' ? 'Chưa nhớ' : 'Để sau'}
              </button>
            )}
          </>
        )}
        {check && (
          <>
            {answer.values.length > 0 && (
              <p>
                Bạn đã trả lời{' '}
                <strong lang="de">{answer.values.join(' · ')}</strong>
              </p>
            )}
            {answer.skipped ? (
              <p>Đã để lại để luyện sau.</p>
            ) : (
              !task.criteria_vi && (
                <strong>
                  {correct(task, answer)
                    ? 'Chính xác'
                    : answer.aid
                      ? 'Đã luyện với bản chép'
                      : 'Cần luyện thêm'}
                </strong>
              )
            )}
            {task.fields?.map((f, i) => (
              <p key={f.label}>
                {f.label} ·{' '}
                {matches(f.accepted, answer.values[i]) ? 'Đúng' : 'Cần luyện'} ·{' '}
                <strong lang="de">{f.accepted[0]}</strong>
              </p>
            ))}
            {audio && <blockquote lang="de">{audio.script_de}</blockquote>}
            {task.model_de && (
              <blockquote lang="de">{task.model_de}</blockquote>
            )}
            <p>{task.feedback_vi}</p>
            {!answer.skipped &&
              task.criteria_vi?.map((c, i) => (
                <label className="criterion" key={c}>
                  <input
                    type="checkbox"
                    checked={!!answer.checks?.[i]}
                    onChange={(e) => {
                      const checks = [...(answer.checks ?? [])];
                      checks[i] = e.target.checked;
                      change({ checks });
                    }}
                  />
                  {c}
                </label>
              ))}
            {task.criteria_vi && !answer.skipped && (
              <small>
                Đánh dấu từng tiêu chí đã đạt. Mục bỏ trống sẽ được ghi là cần
                luyện thêm.
              </small>
            )}
            <button className="button button-dark" onClick={() => advance()}>
              {last
                ? test
                  ? 'Xem kết quả'
                  : 'Lưu và kết thúc'
                : 'Lưu và tiếp tục'}
            </button>
            {!test && !correct(task, answer) && (
              <button className="text-link" onClick={() => advance(true)}>
                Luyện lại ngay
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}
