import type { Card, Material, Question, Topic } from '@/types';
import { shuffle } from './shuffle';

const MAX_DOCUMENT = 75 * 1024 * 1024;
const MAX_TEXT = 1024 * 1024;
const MAX_CARDS = 300;
const fields = ['de', 'vi', 'article', 'plural', 'example', 'translation'] as const;

function parseCsv(text: string) {
  const header = text.split(/\r?\n/, 1)[0];
  const separator = header.includes(';') && !header.includes(',') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let closed = false;

  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (quoted) {
      if (character !== '"') {
        field += character;
      } else if (text[index + 1] === '"') {
        field += '"';
        index++;
      } else {
        quoted = false;
        closed = true;
      }
      continue;
    }
    if (character === separator || character === '\r' || character === '\n') {
      row.push(field);
      field = '';
      closed = false;
      if (character !== separator) {
        if (character === '\r' && text[index + 1] === '\n') index++;
        if (row.some((value) => value.trim())) rows.push(row);
        row = [];
      }
      continue;
    }
    if (character === '"' && field === '' && !closed) {
      quoted = true;
      continue;
    }
    if (closed && /[ \t]/.test(character)) continue;
    if (closed || character === '"') throw new Error('Tệp CSV có dấu ngoặc kép không hợp lệ.');
    field += character;
  }

  if (quoted) throw new Error('Tệp CSV có ô chưa đóng dấu ngoặc kép.');
  row.push(field);
  if (row.some((value) => value.trim())) rows.push(row);

  const keys = rows.shift()?.map((key) => key.trim().toLowerCase()) ?? [];
  if (!keys.includes('de') || !keys.includes('vi') || new Set(keys).size !== keys.length) {
    throw new Error('Hàng đầu của CSV cần có hai cột de và vi, mỗi tên cột xuất hiện một lần.');
  }
  return rows.map((values, index) => {
    if (values.length !== keys.length) throw new Error('Số cột không đúng ở mục CSV ' + (index + 1) + '.');
    return Object.fromEntries(keys.map((key, position) => [key, values[position]]));
  });
}

function parseDeck(id: string, filename: string, extension: string, text: string): Topic {
  let data: unknown;
  if (extension === 'csv') {
    data = parseCsv(text);
  } else {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      throw new Error('JSON không hợp lệ. Hãy kiểm tra lại cú pháp tệp.');
    }
  }
  const object = data && typeof data === 'object' && !Array.isArray(data) ? data as Record<string, unknown> : {};
  const input: unknown = Array.isArray(data) ? data : object.cards;
  if (!Array.isArray(input) || !input.length || input.length > MAX_CARDS) {
    throw new Error('Mỗi bộ thẻ cần từ 1 đến 300 mục. JSON nhận một mảng hoặc đối tượng có trường cards.');
  }

  const previous = new Set<string>();
  const cards = input.map((entry: unknown, index): Card => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('Mục ' + (index + 1) + ' phải là một thẻ có de và vi.');
    }
    const record = entry as Record<string, unknown>;
    const values = Object.fromEntries(fields.map((field) => {
      const value = record[field];
      if (value == null) return [field, ''];
      if (typeof value !== 'string' || value.length > 600) {
        throw new Error('Trường ' + field + ' ở mục ' + (index + 1) + ' cần là văn bản tối đa 600 ký tự.');
      }
      return [field, value.trim().normalize('NFC')];
    }));
    const { de, vi, plural, example, translation } = values;
    const article = values.article || undefined;
    if (!de || !vi) throw new Error('Mục ' + (index + 1) + ' thiếu từ tiếng Đức hoặc nghĩa tiếng Việt.');
    if (article !== undefined && article !== 'der' && article !== 'die' && article !== 'das') {
      throw new Error('Mạo từ ở mục ' + (index + 1) + ' cần là der, die hoặc das.');
    }
    const key = JSON.stringify([article, de, vi]);
    if (previous.has(key)) throw new Error('Mục ' + (index + 1) + ' trùng với một thẻ phía trên.');
    previous.add(key);
    return {
      id: id + '-' + index, de, vi, article, plural, example, translation,
    };
  });

  const filenameTitle = filename.replace(/\.[^.]+$/, '');
  const title = (typeof object.title === 'string' && object.title.trim() ? object.title.trim() : filenameTitle).slice(0, 120);
  return { id, title, german: 'A1', description: 'Bộ thẻ từ tài liệu của bạn.', cards, questions: [] };
}

export function generateQuestions(cards: Card[], ordered = false): Question[] {
  const answers = [...new Set(cards.map((card) => card.vi))];
  if (answers.length < 2) return [];
  const arrange = ordered ? <T>(items: T[]) => items : shuffle;
  const quizCards = arrange(cards).filter((card, index, entries) => entries.findIndex((other) => other.vi === card.vi) === index);
  return quizCards.slice(0, 10).map((card, index) => {
    const options = arrange(answers.filter((answer) => answer !== card.vi)).slice(0, 3);
    options.splice(index % (options.length + 1), 0, card.vi);
    return {
      prompt: '“' + cardLabel(card) + '” nghĩa là gì?',
      options: arrange(options),
      answer: card.vi,
      explanation: cardLabel(card) + ' có nghĩa là ' + card.vi + '.',
    };
  });
}

export function cardLabel(card: Card) {
  return card.article ? card.article + ' ' + card.de : card.de;
}

export async function parseMaterial(file: File): Promise<Material> {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!['csv', 'json', 'txt', 'md', 'pdf'].includes(extension)) {
    throw new Error('Hãy chọn tệp CSV, JSON, PDF, TXT hoặc Markdown (.md).');
  }
  if (!file.size) throw new Error('Tệp đang trống.');
  const limit = extension === 'pdf' ? MAX_DOCUMENT : MAX_TEXT;
  if (file.size > limit) throw new Error('Tệp vượt giới hạn ' + (limit / 1024 / 1024) + ' MB.');
  const bytes = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const digest = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const info = { id: extension + '-' + digest, name: file.name, date: Date.now(), size: file.size };
  if (extension === 'pdf') {
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') {
      throw new Error('Tệp này không có định dạng PDF hợp lệ.');
    }
    return { ...info, content: { kind: 'pdf', blob: new Blob([bytes], { type: 'application/pdf' }) } };
  }
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes).trim();
  } catch {
    throw new Error('Hãy lưu tệp văn bản bằng mã hóa UTF-8.');
  }
  if (!text) throw new Error('Tệp đang trống.');
  if (extension === 'csv' || extension === 'json') {
    return { ...info, content: { kind: 'deck', topic: parseDeck(info.id, file.name, extension, text) } };
  }
  return { ...info, content: { kind: 'text', text } };
}

