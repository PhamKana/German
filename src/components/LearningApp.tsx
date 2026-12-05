'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpTrayIcon, Bars3Icon, BookOpenIcon, ClockIcon, FolderIcon, Squares2X2Icon,
} from '@heroicons/react/24/outline';
import { course } from '@/content/course';
import { isDue } from '@/lib/leitner';
import { addMaterial, addPdfLesson, loadStudy, removeMaterial, reviewCard, saveQuiz, type Grade } from '@/lib/storage';
import type { Material, ProgressMap, QuizResult } from '@/types';
import { Journey } from './Journey';
import { Vocabulary, karten } from './Vocabulary';
import { BackLink, Flashcards, Quiz, TopicView } from './Drills';
import { ImportDialog } from './ImportDialog';
import { MaterialLibrary, MaterialReader } from './Materials';
import { AccountControl, signInError, type GoogleAccount } from './AccountControl';

const tabs = [
  { id: 'hom-nay', title: 'Hôm nay', icon: BookOpenIcon },
  { id: 'lo-trinh', title: 'Lộ trình', icon: Squares2X2Icon },
  { id: 'tu-vung', title: 'Từ vựng', icon: BookOpenIcon },
  { id: 'on-tap', title: 'Ôn tập', icon: ClockIcon },
  { id: 'tai-lieu', title: 'Tài liệu', icon: FolderIcon },
];

export function LearningApp({ googleAuthEnabled, account, signInFailed }: {
  googleAuthEnabled: boolean;
  account: GoogleAccount | null;
  signInFailed: boolean;
}) {
  const [route, setRoute] = useState('hom-nay');
  const [authError, setAuthError] = useState(signInFailed ? signInError : '');
  const [cards, setCards] = useState<ProgressMap>({});
  const [quizzes, setQuizzes] = useState<Record<string, QuizResult>>({});
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [importing, setImporting] = useState<{ pdf?: Material & { content: Extract<Material['content'], { kind: 'pdf' }> } }>();
  const [message, setMessage] = useState('');
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const main = useRef<HTMLElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const [section, id, mode] = route.split('/');
  const topicMaterial = materials.find((file) => file.id === id && file.content.kind === 'deck');
  const imported = materials.flatMap((file) => file.content.kind === 'deck' ? [file.content.topic] : []);
  const topics = [...karten, ...course, ...imported];
  const topic = topics.find((item) => item.id === id);
  const material = materials.find((item) => item.id === id);
  const source = topicMaterial?.content.kind === 'deck' ? topicMaterial.content.source : undefined;
  const tab = section === 'chu-de' ? (topicMaterial ? 'tai-lieu' : 'tu-vung') : ['bai-hoc','tien-do'].includes(section) ? 'hom-nay' : section;
  const due = topics.flatMap((item) => item.cards).filter((card) => cards[card.id] && isDue(cards[card.id]));

  useEffect(() => {
    function fromHash() {
      return window.location.hash.slice(1) || 'hom-nay';
    }
    setRoute(fromHash());
    function navigate() {
      setRoute(fromHash());
      if (mobileMenu.current) mobileMenu.current.open = false;
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    let mounted = true;
    void loadStudy().then((data) => {
      if (!mounted) return;
      setCards(data.cards);
      setQuizzes(data.quizzes);
      setMaterials(data.materials);
    }).catch(() => {
      if (mounted) setStorageError(true);
    }).finally(() => {
      if (mounted) setLoaded(true);
    });
    return () => { mounted = false; };
  }, []);

  function openImport(pdf?: Material) {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (mobileMenu.current?.open) {
      restoreFocus.current = mobileMenu.current.querySelector('summary');
      mobileMenu.current.open = false;
    }
    setImporting(pdf?.content.kind === 'pdf' ? { pdf: { ...pdf, content: pdf.content } } : {});
  }

  function closeImport() {
    setImporting(undefined);
    requestAnimationFrame(() => restoreFocus.current?.focus());
  }

  async function onReview(cardId: string, grade: Grade) {
    const progress = await reviewCard(cardId, grade);
    setCards((current) => ({ ...current, [cardId]: progress }));
  }

  async function onScore(topicId: string, score: number, total: number) {
    const best = await saveQuiz(topicId, score, total);
    setQuizzes((current) => ({ ...current, [topicId]: best }));
  }

  async function onImport(file: Material) {
    if (!(await addMaterial(file))) return false;
    setMaterials((current) => [file, ...current.filter((item) => item.id !== file.id)]);
    setMessage('Đã nạp ' + file.name + ' vào thư viện.');
    window.location.hash = 'tai-lieu';
    return true;
  }

  async function onSaveLesson(pdf: Material, lesson: Material) {
    const sourcePdf = await addPdfLesson(pdf, lesson);
    setMaterials((current) => current.some((item) => item.id === sourcePdf.id)
      ? [lesson, ...current]
      : [lesson, sourcePdf, ...current]);
    setMessage('Đã lưu bài học “' + lesson.name + '”.');
    window.location.hash = 'tai-lieu';
  }

  async function onDelete(materialId: string) {
    await removeMaterial(materialId);
    setMaterials((current) => current.filter((item) => item.id !== materialId));
    setMessage('Đã xóa tài liệu khỏi thư viện.');
    window.location.hash = 'tai-lieu';
  }

  const navigation = tabs.map(({ id: tabId, title, icon: Icon }) => <a key={tabId} href={'#' + tabId} aria-current={tab === tabId ? 'page' : undefined} onClick={() => {
    if (route === tabId && mobileMenu.current?.open) {
      mobileMenu.current.open = false;
      main.current?.focus();
    }
  }}>
    <Icon aria-hidden="true" />{title}
  </a>);

  return <>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      main.current?.focus();
      main.current?.scrollIntoView();
    }}>Đến nội dung chính</a>
    <header className={googleAuthEnabled ? 'topbar topbar-with-account' : 'topbar'}>
      <div className="shell topbar-inner">
        <a href="#hom-nay" className="brand" aria-label="Deutsch A1–A2, hôm nay">
          <span className="brand-icon"><BookOpenIcon aria-hidden="true" /></span>
          <span>Deutsch<span className="brand-level"> A1–A2</span><small>HỌC TIẾNG ĐỨC</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Chính">{navigation}</nav>
        <div className="topbar-actions">
          <button className="button button-dark desktop-import" type="button" onClick={() => openImport()} disabled={!loaded || storageError}><ArrowUpTrayIcon />Nạp tài liệu</button>
          {googleAuthEnabled && <AccountControl account={account} onError={setAuthError} />}
          <details className="mobile-menu" name="topbar-menu" ref={mobileMenu}>
            <summary className="icon-button" aria-label="Mở điều hướng"><Bars3Icon /></summary>
            <nav aria-label="Chính">{navigation}<button className="button button-dark" onClick={() => openImport()} disabled={!loaded || storageError}><ArrowUpTrayIcon />Nạp tài liệu</button></nav>
          </details>
        </div>
      </div>
    </header>

    <main id="main-content" tabIndex={-1} ref={main} className="shell main">
      {authError && <p role="alert" className="notice">{authError}</p>}
      {storageError && <p role="alert" className="notice">Không mở được bộ nhớ học tập. Hãy cho phép trình duyệt lưu dữ liệu và tải lại trang.</p>}
      {['hom-nay','lo-trinh','bai-hoc','tien-do'].includes(section) && <Journey section={section} id={id} flashDue={due.length}/>}
      {section === 'tu-vung' && <Vocabulary topics={topics} cards={cards}/>}
      {section === 'on-tap' && <div className="study-shell">
        <header className="page-heading">
          <h1>Ôn tập</h1>
          <p>Thẻ đã học sẽ quay lại theo mức độ bạn ghi nhớ.</p>
        </header>
        {!id && <Journey section="on-tap"/>}
        {!loaded ? <p role="status">Đang mở tiến độ…</p>
          : id === 'luyen'
            ? <ReviewSession cards={due} onReview={onReview} />
            : <section className="panel empty-state">
              <span className="topic-icon tone-rose"><ClockIcon /></span>
              <h2>{due.length ? due.length + ' thẻ đến lịch ôn' : 'Chưa có thẻ đến lịch ôn'}</h2>
              <p>{due.length ? 'Dành vài phút để ôn lại các từ đã học.' : 'Học thêm một chủ đề hoặc quay lại khi thẻ đến lịch.'}</p>
              <a className="button button-dark" href={due.length ? '#on-tap/luyen' : '#lo-trinh'}>{due.length ? 'Bắt đầu ôn' : 'Về lộ trình'}</a>
            </section>}
      </div>}
      {section === 'tai-lieu' && <div className="study-shell library-shell">
        {!loaded ? <p role="status">Đang mở thư viện…</p> : id
          ? material ? <>
              <BackLink href="#tai-lieu">Thư viện</BackLink>
              <MaterialReader material={material} onDelete={onDelete} onCreateLesson={() => openImport(material)} key={id} />
            </> : <Missing href="#tai-lieu" label="Về thư viện" />
          : <MaterialLibrary materials={materials} onOpen={() => openImport()} message={message} disabled={storageError} />}
      </div>}
      {section === 'chu-de' && <div className="study-shell">
        {!loaded ? <p role="status">Đang mở bài học…</p> : topic ? <>
          <BackLink href={mode ? '#chu-de/' + topic.id : '#' + tab}>{mode ? 'Về chủ đề' : (topicMaterial ? 'Thư viện' : 'Sổ từ vựng')}</BackLink>
          <header className="page-heading">
            <p className="page-kicker" lang="de">{topic.german}</p>
            <h1>{topic.title}</h1>
            {!mode && <p>{topic.description}</p>}
          </header>
          {mode === 'the' ? <Flashcards key={route} cards={topic.cards} topic={topic} onReview={onReview} />
            : mode === 'quiz' ? <Quiz key={route} topic={topic} best={quizzes[topic.id]} onScore={onScore} />
            : <TopicView topic={topic} learned={topic.cards.filter((card) => cards[card.id]).length} best={quizzes[topic.id]} />}
          {topicMaterial && !mode && <div className="file-actions">
            {source && materials.some((item) => item.id === source.materialId) && <a className="text-link" href={'#tai-lieu/' + source.materialId}>Mở PDF nguồn</a>}
            <a className="text-link" href={'#tai-lieu/' + topicMaterial.id}>{source ? 'Quản lý bài học' : 'Quản lý tệp gốc'}</a>
          </div>}
        </> : <Missing href="#lo-trinh" label="Về lộ trình" />}
      </div>}
      {!['hom-nay','tu-vung','bai-hoc','tien-do','lo-trinh', 'on-tap', 'tai-lieu', 'chu-de'].includes(section) && <Missing href="#lo-trinh" label="Về lộ trình" />}
    </main>

    <footer className="footer">
      <div className="shell footer-inner">
        <div><strong>Deutsch A1–A2</strong><p>Web tự học tiếng Đức bằng tiếng Việt</p></div>
        <nav aria-label="Chân trang"><a href="#lo-trinh">Lộ trình</a><a href="#on-tap">Ôn tập</a><a href="#tai-lieu">Tài liệu</a></nav>
      </div>
    </footer>
    {importing && <ImportDialog initialPdf={importing.pdf} onClose={closeImport} onImport={onImport} onSaveLesson={onSaveLesson} />}
  </>;
}

function Missing({ href, label }: { href: string; label: string }) {
  return <section className="panel empty-state">
    <h1>Không tìm thấy nội dung</h1>
    <a className="button button-dark" href={href}>{label}</a>
  </section>;
}

function ReviewSession({ cards, onReview }: React.ComponentProps<typeof Flashcards>) {
  const [deck] = useState(cards);
  if (!deck.length) return <section className="panel empty-state"><h2>Chưa có thẻ đến lịch ôn</h2><a className="button button-dark" href="#lo-trinh">Về lộ trình</a></section>;
  return <Flashcards cards={deck} onReview={onReview} />;
}


