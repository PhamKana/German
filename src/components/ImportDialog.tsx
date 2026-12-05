import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowDownTrayIcon, ArrowUpTrayIcon, DocumentTextIcon, PlusIcon, XMarkIcon,
} from '@heroicons/react/24/outline';
import { generateQuestions, parseMaterial } from '@/lib/import-material';
import { MAX_PAGES_PER_DRAFT, openPdf, readPdfPages, type StudyPage } from '@/lib/pdf-text';
import { suggestPdfCards, type DraftCard } from '@/lib/pdf-study';
import type { Card, Material } from '@/types';

type PdfMaterial = Material & { content: Extract<Material['content'], { kind: 'pdf' }> };
type PdfHandle = Awaited<ReturnType<typeof openPdf>>;
type PdfState = { material: PdfMaterial; document: PdfHandle['document'] };
type Stage = 'file' | 'pages' | 'review';

interface Props {
  initialPdf?: PdfMaterial;
  onClose: () => void;
  onImport: (material: Material) => Promise<boolean>;
  onSaveLesson: (pdf: PdfMaterial, lesson: Material) => Promise<void>;
}

const origins: Record<DraftCard['origin'], string> = {
  course: 'Từ vựng A1',
  dictionary: 'Tra từ điển',
  pdf: 'Có nghĩa trong PDF',
  manual: 'Tự nhập nghĩa',
};

interface PageFieldProps {
  label: string;
  value: string;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: string) => void;
}

function PageField({ label, value, min, max, disabled, onChange }: PageFieldProps) {
  const page = Number(value);
  function step(direction: number) {
    onChange(String(Math.min(max, Math.max(min, Math.trunc(page) + direction))));
  }

  return <div className="page-field" role="group" aria-label={label}>
    <span aria-hidden="true">{label}</span>
    <div className="page-stepper">
      <button type="button" aria-label={'Giảm ' + label.toLowerCase()} disabled={disabled || page <= min} onClick={() => step(-1)}>−</button>
      <input aria-label={label} type="number" min={min} max={max} required disabled={disabled}
        value={value} onChange={(event) => onChange(event.currentTarget.value)} />
      <button type="button" aria-label={'Tăng ' + label.toLowerCase()} disabled={disabled || page >= max} onClick={() => step(1)}>+</button>
    </div>
  </div>;
}

export function ImportDialog({ initialPdf, onClose, onImport, onSaveLesson }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const job = useRef<AbortController | null>(null);
  const pdfRef = useRef<PdfHandle | null>(null);
  const dragDepth = useRef(0);
  const [file, setFile] = useState<File>();
  const [pdf, setPdf] = useState<PdfState>();
  const [stage, setStage] = useState<Stage>('file');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [working, setWorking] = useState('');
  const [saving, setSaving] = useState(false);
  const [start, setStart] = useState('1');
  const [end, setEnd] = useState('1');
  const [pages, setPages] = useState<StudyPage[]>([]);
  const [draft, setDraft] = useState<DraftCard[]>([]);
  const [deckId, setDeckId] = useState('');
  const [title, setTitle] = useState('');
  const [reviewTab, setReviewTab] = useState<'cards' | 'quiz' | 'source'>('cards');
  const isPdf = Boolean(initialPdf || (file && /\.pdf$/i.test(file.name)));

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      job.current?.abort();
      if (pdfRef.current) void pdfRef.current.destroy().catch(() => {});
      if (element?.open) element.close();
    };
  }, []);

  useEffect(() => {
    if (stage !== 'file') {
      if (dialog.current) dialog.current.scrollTop = 0;
      heading.current?.focus();
    }
  }, [stage]);

  function setFileFrom(files: FileList | null) {
    if (working || saving || !files?.length) return;
    if (files.length !== 1) {
      setError('Hãy nạp từng tệp một.');
      return;
    }
    setFile(files[0]);
    setError('');
  }

  function drop(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (stage === 'file') setFileFrom(event.dataTransfer.files);
  }

  async function openMaterial(event: FormEvent) {
    event.preventDefault();
    if ((!file && !initialPdf) || job.current || saving) return;
    const controller = new AbortController();
    job.current = controller;
    setWorking(isPdf ? 'Đang mở PDF…' : 'Đang nạp…');
    setError('');
    try {
      const material = initialPdf ?? await parseMaterial(file!);
      controller.signal.throwIfAborted();
      if (material.content.kind !== 'pdf') {
        if (await onImport(material)) onClose();
        else setError('Tệp này đã có trong thư viện.');
        return;
      }
      const handle = await openPdf(material.content.blob, controller.signal);
      if (controller.signal.aborted) {
        await handle.destroy();
        return;
      }
      pdfRef.current = handle;
      setPdf({ material: { ...material, content: material.content }, document: handle.document });
      setStart('1');
      setEnd(String(Math.min(handle.document.numPages, 5)));
      setStage('pages');
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa mở được tệp.');
    } finally {
      if (job.current === controller) {
        job.current = null;
        setWorking('');
      }
    }
  }

  async function buildDraft(event: FormEvent) {
    event.preventDefault();
    if (!pdf || job.current) return;
    const first = Number(start);
    const last = Number(end);
    if (!start || !end || !Number.isInteger(first) || !Number.isInteger(last) || first < 1 || last > pdf.document.numPages || last < first || last - first >= MAX_PAGES_PER_DRAFT) {
      setError('Hãy chọn khoảng trang hợp lệ, tối đa 20 trang mỗi lần.');
      return;
    }
    const controller = new AbortController();
    job.current = controller;
    setError('');
    setWorking('Đang đọc PDF…');
    try {
      const extracted = await readPdfPages(pdf.document, first, last, controller.signal, (page, ocr) => {
        setWorking((ocr ? 'Đang nhận dạng ảnh ở trang ' : 'Đang đọc trang ') + page + '/' + last + '…');
      });
      controller.signal.throwIfAborted();
      if (!extracted.some((page) => /\p{L}{2,}/u.test(page.text))) {
        setError('Chưa đọc được chữ ở khoảng trang này. Hãy chọn trang khác hoặc thử bản PDF rõ hơn.');
        return;
      }
      setWorking('Đang tạo flashcard và quiz…');
      const id = 'pdf-deck-' + crypto.randomUUID();
      const cards = await suggestPdfCards(extracted, id);
      controller.signal.throwIfAborted();
      setDeckId(id);
      setPages(extracted);
      setDraft(cards.map((card) => ({ ...card, de: card.article ? card.article + ' ' + card.de : card.de })));
      setTitle((pdf.material.name.replace(/\.pdf$/i, '') + ' · Trang ' + first + '–' + last).slice(0, 120));
      setReviewTab('cards');
      setStage('review');
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa tạo được bản nháp.');
    } finally {
      if (job.current === controller) {
        job.current = null;
        setWorking('');
      }
    }
  }

  const selection = draft.filter((card) => card.selected);
  const cards = selection.filter((card) => card.de.trim() && card.vi.trim()).map(({ id, de, vi, plural, example, translation, sourcePage }): Card => {
    const match = /^(der|die|das)\s+(.+)$/i.exec(de.trim());
    const article = match?.[1].toLowerCase();
    return { id, de: match?.[2] ?? de.trim(), vi: vi.trim(),
      article: article === 'der' || article === 'die' || article === 'das' ? article : undefined,
      plural: plural?.trim(), example: example?.trim(), translation: translation?.trim(), sourcePage,
    };
  });
  const quiz = generateQuestions(cards, true);
  const incomplete = selection.length !== cards.length;
  const duplicate = new Set(cards.map((card) => [card.article, card.de.toLocaleLowerCase('de'), card.vi.toLocaleLowerCase('vi')].join('|'))).size !== cards.length;

  function updateCard(id: string, field: 'de' | 'vi' | 'selected', value: string | boolean) {
    setDraft((list) => list.map((card) => {
      if (card.id !== id) return card;
      if (field === 'selected') return { ...card, selected: Boolean(value) };
      if (field === 'de') return { ...card, de: String(value), plural: undefined };
      return { ...card, vi: String(value) };
    }));
  }

  async function saveLesson(event: FormEvent) {
    event.preventDefault();
    if (!pdf || saving || !title.trim() || incomplete || duplicate || !quiz.length) return;
    setSaving(true);
    setError('');
    try {
      await onSaveLesson(pdf.material, {
        id: deckId,
        name: title.trim(),
        date: Date.now(),
        size: 0,
        content: {
          kind: 'deck',
          source: { materialId: pdf.material.id, name: pdf.material.name, startPage: Number(start), endPage: Number(end) },
          topic: { id: deckId, title: title.trim(), german: 'A1', description: 'Từ vựng và quiz từ giáo trình của bạn.', cards, questions: quiz },
        },
      });
      onClose();
    } catch {
      setError('Chưa lưu được bài học. Bản nháp vẫn ở đây để bạn thử lại.');
    } finally {
      setSaving(false);
    }
  }

  async function storePdfOnly() {
    if (!pdf || saving) return;
    setSaving(true);
    setError('');
    try {
      if (await onImport(pdf.material)) onClose();
      else setError('PDF này đã có trong thư viện.');
    } catch {
      setError('Chưa lưu được PDF. Hãy thử lại.');
    } finally {
      setSaving(false);
    }
  }

  function backToFile() {
    if (pdfRef.current) void pdfRef.current.destroy().catch(() => {});
    pdfRef.current = null;
    setPdf(undefined);
    setError('');
    setStage('file');
  }

  function stop() {
    if (!job.current) return;
    job.current.abort();
    setWorking('Đang dừng…');
  }

  return <dialog ref={dialog} className={'modal import-modal' + (stage === 'review' ? ' review-modal' : '')} aria-labelledby="import-title"
    onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
    onDragOver={(event) => {
      if (event.dataTransfer.types.includes('Files')) {
        event.preventDefault();
        event.dataTransfer.dropEffect = stage === 'file' && !working ? 'copy' : 'none';
      }
    }}
    onDrop={drop}
  >
    <div className="modal-head">
      <h2 id="import-title" tabIndex={-1} ref={heading}>{stage === 'review' ? 'Duyệt bài học' : stage === 'pages' ? 'Chọn trang PDF' : initialPdf ? 'Tạo bài học từ PDF' : 'Nạp tài liệu'}</h2>
      <button autoFocus className="icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Đóng"><XMarkIcon /></button>
    </div>
    {stage === 'file' && <form onSubmit={(event) => void openMaterial(event)}>
      {initialPdf ? <p className="import-document"><DocumentTextIcon />{initialPdf.name}</p> : <>
        <input ref={input} className="sr-only" type="file" accept=".csv,.json,.pdf,.txt,.md" aria-label="Chọn tệp tài liệu" tabIndex={-1}
          onChange={(event) => { setFileFrom(event.currentTarget.files); event.currentTarget.value = ''; }} />
        <button type="button" className={'file-picker pdf-drop' + (dragging ? ' dragging' : '')} disabled={Boolean(working || saving)}
          onClick={() => input.current?.click()}
          onDragEnter={(event) => { if (event.dataTransfer.types.includes('Files')) { dragDepth.current++; setDragging(true); } }}
          onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}>
          <ArrowUpTrayIcon />
          <span><strong>{file?.name ?? 'Thả giáo trình PDF vào đây'}</strong><small>{file ? 'Bấm để chọn tệp khác' : 'hoặc bấm để chọn tệp'}</small></span>
        </button>
        <div className="import-kinds">
          <p><strong>PDF tối đa 75 MB</strong> để tạo flashcard Đức–Việt và quiz. CSV, JSON, TXT và Markdown vẫn dùng được.</p>
        </div>
        <div className="template-links">
          <a className="text-link" href="/bo-the-mau.csv" download><ArrowDownTrayIcon /> Mẫu CSV</a>
          <a className="text-link" href="/bo-the-mau.json" download><ArrowDownTrayIcon /> Mẫu JSON</a>
        </div>
      </>}
      {error && <p className="form-message" role="alert">{error}</p>}
      {working && <p className="form-message" role="status">{working}</p>}
      <div className="modal-actions">
        <button className="button button-outline" type="button" onClick={onClose} disabled={saving}>Hủy</button>
        <button className="button button-dark" type="submit" disabled={(!file && !initialPdf) || Boolean(working || saving)}>{isPdf ? 'Mở PDF' : 'Nạp tài liệu'}</button>
      </div>
    </form>}
    {stage === 'pages' && pdf && <form onSubmit={(event) => void buildDraft(event)}>
      <p className="import-document"><DocumentTextIcon /> <span>{pdf.material.name}<small>{pdf.document.numPages} trang</small></span></p>
      <p className="import-hint">Chọn tối đa 20 trang cho mỗi bài học. Trang scan sẽ được nhận dạng chữ tiếng Đức trên thiết bị.</p>
      <div className="range-fields">
        <PageField label="Từ trang" value={start} onChange={setStart} min={1} max={pdf.document.numPages} disabled={Boolean(working || saving)} />
        <PageField label="Đến trang" value={end} onChange={setEnd} min={Number(start) || 1} max={pdf.document.numPages} disabled={Boolean(working || saving)} />
      </div>
      {working && <p className="form-message" role="status">{working}</p>}
      {error && <p className="form-message" role="alert">{error}</p>}
      <div className="modal-actions">
        {working ? <button type="button" className="button button-outline" onClick={stop}>Dừng</button> :
          <button type="button" className="button button-outline" onClick={backToFile} disabled={saving}>Quay lại</button>}
        {!initialPdf && !working && <button type="button" className="button button-outline" onClick={() => void storePdfOnly()} disabled={saving}>Chỉ lưu PDF</button>}
        <button type="submit" className="button button-dark" disabled={Boolean(working || saving)}>Tạo bản nháp</button>
      </div>
    </form>}
    {stage === 'review' && pdf && <form onSubmit={(event) => void saveLesson(event)}>
      <p className="import-document"><DocumentTextIcon /><span>{pdf.material.name}<small>Trang {start}–{end} · Bản nháp chưa lưu</small></span></p>
      <label className="review-title">Tên bài học<input value={title} onChange={(event) => setTitle(event.currentTarget.value)} maxLength={120} required disabled={saving} /></label>
      <div className="review-nav" role="group" aria-label="Nội dung bản nháp">
        <button type="button" className="button button-outline" aria-pressed={reviewTab === 'cards'} onClick={() => setReviewTab('cards')}>Flashcard ({cards.length})</button>
        <button type="button" className="button button-outline" aria-pressed={reviewTab === 'quiz'} onClick={() => setReviewTab('quiz')}>Quiz ({quiz.length})</button>
        <button type="button" className="button button-outline" aria-pressed={reviewTab === 'source'} onClick={() => setReviewTab('source')}>Văn bản PDF</button>
      </div>
      {reviewTab === 'cards' && <>
        <p className="import-hint">Kiểm tra nghĩa tiếng Việt theo ngữ cảnh. Bỏ dấu chọn ở thẻ bạn muốn loại.</p>
        <ol className="draft-cards">{draft.map((card, index) => <li key={card.id} className={'draft-card' + (card.selected ? '' : ' draft-card-skipped')}>
          <label className="draft-pick"><input type="checkbox" checked={card.selected} onChange={(event) => updateCard(card.id, 'selected', event.currentTarget.checked)} disabled={saving} /><span>Giữ thẻ {index + 1}</span></label>
          <p className="draft-meta">{card.sourcePage ? 'Trang ' + card.sourcePage + ' · ' : ''}{origins[card.origin]}</p>
          <div className="draft-fields">
            <label>Tiếng Đức<input lang="de" value={card.de} maxLength={120} onChange={(event) => updateCard(card.id, 'de', event.currentTarget.value)} disabled={saving} /></label>
            <label>Nghĩa tiếng Việt<input value={card.vi} maxLength={180} onChange={(event) => updateCard(card.id, 'vi', event.currentTarget.value)} disabled={saving} /></label>
          </div>
          {card.example && <p className="draft-example" lang="de">{card.example}</p>}
        </li>)}</ol>
        {draft.length < 30 && <button type="button" className="button button-outline draft-add" disabled={saving} onClick={() =>
          setDraft((list) => [...list, { id: deckId + '-' + crypto.randomUUID(), de: '', vi: '', origin: 'manual', selected: true }])
        }><PlusIcon />Thêm thẻ</button>}
      </>}
      {reviewTab === 'quiz' && (quiz.length ? <>
        <p className="import-hint">Quiz dùng các nghĩa đang giữ trong flashcard. Sửa nghĩa ở tab Flashcard để cập nhật câu hỏi và đáp án.</p>
        <ol className="draft-quiz">{quiz.map((item) => <li key={item.prompt + item.answer}>
          <strong>{item.prompt}</strong>
          <ul>{item.options.map((option) => <li key={option} className={option === item.answer ? 'draft-correct' : undefined}>
            {option}{option === item.answer && <span> · Đáp án đúng</span>}
          </li>)}</ul>
        </li>)}</ol>
      </> : <p className="import-hint">Giữ ít nhất hai thẻ có nghĩa tiếng Việt khác nhau để tạo quiz.</p>)}
      {reviewTab === 'source' && <div className="draft-source">{pages.map((page) => <details key={page.number}>
        <summary>Trang {page.number}{page.ocr ? ' · OCR' : ''}</summary>
        <p lang="de">{page.text || 'Chưa nhận dạng được chữ ở trang này.'}</p>
      </details>)}</div>}
      {incomplete && <p className="form-message">Hãy điền tiếng Đức và nghĩa tiếng Việt cho tất cả thẻ đã chọn.</p>}
      {duplicate && <p className="form-message">Hãy bỏ chọn một trong các thẻ bị trùng.</p>}
      {!incomplete && !quiz.length && <p className="form-message">Cần ít nhất hai nghĩa khác nhau để lưu bài học có quiz.</p>}
      {error && <p className="form-message" role="alert">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="button button-outline" disabled={saving} onClick={() => { setStage('pages'); setError(''); }}>Chọn lại trang</button>
        <button type="submit" className="button button-dark" disabled={saving || !title.trim() || incomplete || duplicate || !quiz.length}>{saving ? 'Đang lưu…' : 'Lưu bài học'}</button>
      </div>
    </form>}
  </dialog>;
}
