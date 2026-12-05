export type Box = 1 | 2 | 3 | 4 | 5;

export interface WordProgress {
  box: Box;
  lastReviewed: number;
  nextDue: number;
}

export type ProgressMap = Record<string, WordProgress>;

export interface Card {
  id: string;
  de: string;
  vi: string;
  example?: string;
  translation?: string;
  article?: 'der' | 'die' | 'das';
  plural?: string;
  sourcePage?: number;
}

export interface Question {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  audio?: string;
}

export interface Topic {
  id: string;
  title: string;
  german: string;
  description: string;
  cards: Card[];
  questions: Question[];
}

export interface QuizResult {
  score: number;
  total: number;
  date: number;
}

export interface PdfLessonSource {
  materialId: string;
  name: string;
  startPage: number;
  endPage: number;
}

export interface Material {
  id: string;
  name: string;
  date: number;
  size: number;
  content:
    | { kind: 'deck'; topic: Topic; source?: PdfLessonSource }
    | { kind: 'text'; text: string }
    | { kind: 'pdf'; blob: Blob };
}
