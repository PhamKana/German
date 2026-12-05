import { useEffect, useState } from 'react';
import {
  ArrowDownTrayIcon, ArrowUpTrayIcon, BookOpenIcon, DocumentTextIcon,
  FolderOpenIcon, TrashIcon,
} from '@heroicons/react/24/outline';
import { parseMaterial } from '@/lib/import-material';
import type { Material } from '@/types';

export function MaterialLibrary({ materials, onOpen, message, disabled }: { materials: Material[]; onOpen: () => void; message: string; disabled: boolean }) {
  return <>
    <header className="page-heading library-heading">
      <div><h1>Tài liệu của bạn</h1><p>Bộ thẻ và tài liệu đã lưu trên trình duyệt này.</p></div>
      {!!materials.length && <button className="button button-dark" onClick={onOpen} disabled={disabled}><ArrowUpTrayIcon /> Nạp tài liệu</button>}
    </header>
    {message && <p role="status" className="notice">{message}</p>}
    {materials.length ? <ul className="material-list">
      {materials.map((material) => {
        const deck = material.content.kind === 'deck' ? material.content.topic : null;
        const href = deck ? '#chu-de/' + deck.id : '#tai-lieu/' + material.id;
        return <li key={material.id} className="panel material-row">
          <span className={'topic-icon tone-' + (deck ? 'rose' : 'blue')}>{deck ? <BookOpenIcon /> : <DocumentTextIcon />}</span>
          <div><a className="material-name" href={href}>{deck?.title ?? material.name}</a>
            <p>{deck ? deck.cards.length + ' flashcard' : material.name.split('.').pop()?.toUpperCase()}</p>
          </div>
          <a className="button button-outline" href={href}>{deck ? 'Mở bộ thẻ' : 'Đọc tài liệu'}</a>
        </li>;
      })}
    </ul> : <section className="panel empty-state">
      <span className="topic-icon tone-rose"><FolderOpenIcon /></span>
      <h2>Thư viện đang trống</h2>
      <p>Nạp giáo trình PDF để tạo flashcard và quiz, hoặc lưu tài liệu bạn đang học.</p>
      <button className="button button-dark" onClick={onOpen} disabled={disabled}><ArrowUpTrayIcon /> Nạp tài liệu</button>
    </section>}
  </>;
}

export function MaterialReader({ material, onDelete, onCreateLesson }: { material: Material; onDelete: (id: string) => Promise<void>; onCreateLesson: () => void }) {
  const [url, setUrl] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const content = material.content;

  useEffect(() => {
    if (content.kind !== 'pdf') return;
    const objectUrl = URL.createObjectURL(content.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [content]);

  async function remove() {
    if (working) return;
    setWorking(true);
    setError('');
    try {
      await onDelete(material.id);
    } catch {
      setError('Chưa xóa được tài liệu. Hãy thử lại.');
    } finally {
      setWorking(false);
    }
  }

  return <>
    <header className="page-heading library-heading">
      <div><h1>{content.kind === 'deck' ? content.topic.title : material.name}</h1></div>
      {content.kind === 'pdf' && url && <div className="button-row">
        <a className="button button-outline" href={url} download={material.name}><ArrowDownTrayIcon />Tải PDF</a>
        <button className="button button-dark" type="button" onClick={onCreateLesson}><BookOpenIcon />Tạo bài học</button>
      </div>}
    </header>
    {content.kind === 'text' && <article className="panel document-text">{content.text}</article>}
    {content.kind === 'pdf' && url && <iframe className="document-pdf" src={url} title={'Đọc ' + material.name} />}
    <div className="file-actions">
      {confirm ? <>
        <p>Xóa tệp này khỏi thư viện?</p>
        <button className="button button-outline" disabled={working} onClick={() => setConfirm(false)}>Giữ lại</button>
        <button className="button button-dark" disabled={working} onClick={() => void remove()}>{working ? 'Đang xóa…' : 'Xóa tài liệu'}</button>
      </> : <button className="button button-outline" onClick={() => setConfirm(true)}><TrashIcon />Xóa tài liệu</button>}
    </div>
    {error && <p role="alert" className="form-message">{error}</p>}
  </>;
}

