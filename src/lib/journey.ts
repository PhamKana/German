import content from '@/content/m01.json';

export interface Task {
  id: string;
  goal: string;
  type: string;
  instruction_vi: string;
  feedback_vi: string;
  de?: string;
  partner_de?: string;
  options?: string[];
  accepted?: string[];
  fields?: { label: string; accepted: string[] }[];
  model_de?: string;
  criteria_vi?: string[];
  audio?: string;
}
export const practice: Task[] = content.lessons.flatMap(
  (lesson) => lesson.activities as Task[],
);
export const sets = content.lessons.flatMap(
  (lesson) => lesson.assessment_sets ?? [],
);
export const tasks = Object.fromEntries(
  [...practice, ...sets.flatMap((set) => set.activities)].map((task) => [
    task.id,
    task,
  ]),
) as Record<string, Task>;
export const skills = ['Nghe', 'Đọc', 'Viết', 'Nói', 'Tương tác'];
export const lessonFor = (id: string) =>
  content.lessons.find((lesson) =>
    lesson.activities.some((task) => task.id === id),
  ) ?? content.lessons[2];
export const practiceFor = (goal: string) =>
  ({ G01: 'T01', G02: 'T04', G03: 'T05', G04: 'T03', G05: 'T08' })[
    goal as 'G01' | 'G02' | 'G03' | 'G04' | 'G05'
  ];
export interface Answer {
  values: string[];
  heard?: boolean;
  aid?: boolean;
  skipped?: boolean;
  checks?: boolean[];
}
export interface Attempt {
  id: string;
  answers: Record<string, Answer>;
  items: string[];
  index: number;
  mode: 'practice' | 'test' | 'review' | 'repair';
  stage: 'answer' | 'check';
  set?: string;
}
export interface Result {
  task: string;
  answer: Answer;
  passed: boolean;
  run: string;
  source: string;
  time: number;
  set?: string;
}
export interface Study {
  version: number;
  days: number;
  minutes: number;
  next: number;
  count: number;
  session?: Attempt;
  evidence: Record<string, Result>;
  history: Result[];
  queue: Record<string, { step: number; due: number }>;
}
export const empty: Study = {
  version: content.version,
  days: 5,
  minutes: 30,
  next: 0,
  count: 0,
  evidence: {},
  history: [],
  queue: {},
};
export const blank = (): Answer => ({ values: [] });
const norm = (s: string) =>
  s
    .normalize('NFC')
    .trim()
    .replace(/[.!?,;:]+$/u, '')
    .trim()
    .replace(/\s+/gu, ' ')
    .toLocaleLowerCase('de');
export const matches = (accepted: string[], value = '') =>
  accepted.some((v) => norm(v) === norm(value));
export function correct(task: Task, a: Answer) {
  if (a.skipped || (task.audio && (!a.heard || a.aid))) return false;
  if (task.criteria_vi) return task.criteria_vi.every((_, i) => a.checks?.[i]);
  return (task.fields ?? [{ accepted: task.accepted ?? [] }]).every((f, i) =>
    matches(f.accepted, a.values[i]),
  );
}
export function dueItems(s: Study) {
  return Object.entries(s.queue)
    .filter(([, q]) => q.due <= Date.now())
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, 5)
    .map(([id]) => id);
}
export function begin(s: Study, mode: Attempt['mode'], target?: string): Study {
  const set = sets[s.count % sets.length];
  let items: string[];
  if (mode === 'test')
    items = set.activities.filter((t) => !s.evidence[t.goal]).map((t) => t.id);
  else if (mode === 'review') items = dueItems(s);
  else if (mode === 'repair' && target) items = [target];
  else
    items = lessonFor(practice[s.next]?.id)
      .activities.map((t) => t.id)
      .filter((id) => practice.findIndex((t) => t.id === id) >= s.next);
  if (!items.length) return s;
  return {
    ...s,
    session: {
      id: crypto.randomUUID(),
      mode,
      items,
      index: 0,
      answers: {},
      stage: 'answer',
      set: mode === 'test' ? set.id : undefined,
    },
  };
}
export function record(s: Study, run: Attempt, id: string): Study {
  const task = tasks[id],
    answer = run.answers[id] ?? blank();
  const result: Result = {
    task: id,
    answer,
    run: run.id,
    passed: correct(task, answer),
    source: task.criteria_vi ? 'Tự đánh giá' : 'Tự động',
    time: Date.now(),
    set: run.set,
  };
  if (s.history.some((r) => r.run === run.id && r.task === id)) return s;
  const evidence = { ...s.evidence },
    queue = { ...s.queue };
  if (result.passed && run.mode === 'test') evidence[task.goal] = result;
  const reviewId = run.mode === 'test' ? practiceFor(task.goal) : id;
  if (!result.passed || run.mode === 'review') {
    const step = result.passed ? (queue[reviewId]?.step ?? 0) + 1 : 0;
    if (step > 2) delete queue[reviewId];
    else
      queue[reviewId] = { step, due: Date.now() + [1, 3, 7][step] * 86400000 };
  }
  return { ...s, history: [...s.history, result], evidence, queue };
}
