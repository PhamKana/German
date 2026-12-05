import { openDB, type DBSchema } from 'idb';
import { defaultProgress, onEasy, onGood, onMiss } from './leitner';
import type { Material, QuizResult, WordProgress } from '@/types';

interface StudyDatabase extends DBSchema {
  cards: { key: string; value: WordProgress };
  quizzes: { key: string; value: QuizResult };
  materials: { key: string; value: Material };
}

export type Grade = 'miss' | 'good' | 'easy';

let database: ReturnType<typeof openDB<StudyDatabase>> | undefined;

function getDatabase() {
  database ??= openDB<StudyDatabase>('german-a1-vi', 1, {
    upgrade(db) {
      db.createObjectStore('cards');
      db.createObjectStore('quizzes');
      db.createObjectStore('materials', { keyPath: 'id' });
    },
    blocking() {
      void database?.then((db) => db.close());
      database = undefined;
    },
  }).catch((error) => {
    database = undefined;
    throw error;
  });
  return database;
}

export async function loadStudy() {
  const db = await getDatabase();
  const tx = db.transaction(['cards', 'quizzes', 'materials']);
  const cards = tx.objectStore('cards');
  const quizzes = tx.objectStore('quizzes');
  const [cardKeys, cardProgress, quizKeys, quizResults, materials] = await Promise.all([
    cards.getAllKeys(), cards.getAll(), quizzes.getAllKeys(), quizzes.getAll(),
    tx.objectStore('materials').getAll(),
  ]);
  await tx.done;
  return {
    cards: Object.fromEntries(cardKeys.map((key, index) => [key, cardProgress[index]])),
    quizzes: Object.fromEntries(quizKeys.map((key, index) => [key, quizResults[index]])),
    materials: materials.sort((a, b) => b.date - a.date),
  };
}

export async function reviewCard(id: string, grade: Grade) {
  const db = await getDatabase();
  const tx = db.transaction('cards', 'readwrite');
  const previous = (await tx.store.get(id)) ?? defaultProgress();
  const gradeCard = { miss: onMiss, good: onGood, easy: onEasy }[grade];
  const progress = gradeCard(previous);
  await tx.store.put(progress, id);
  await tx.done;
  return progress;
}

export async function saveQuiz(id: string, score: number, total: number) {
  const db = await getDatabase();
  const tx = db.transaction('quizzes', 'readwrite');
  const previous = await tx.store.get(id);
  const best = previous && previous.score / previous.total > score / total
    ? previous
    : { score, total, date: Date.now() };
  await tx.store.put(best, id);
  await tx.done;
  return best;
}

export async function addMaterial(material: Material) {
  const db = await getDatabase();
  const tx = db.transaction('materials', 'readwrite');
  if (await tx.store.getKey(material.id)) {
    await tx.done;
    return false;
  }
  await tx.store.add(material);
  await tx.done;
  return true;
}

export async function addPdfLesson(pdf: Material, lesson: Material) {
  const db = await getDatabase();
  const tx = db.transaction('materials', 'readwrite');
  const existing = await tx.store.get(pdf.id);
  const writes = [tx.store.add(lesson)];
  if (!existing) writes.push(tx.store.add(pdf));
  await Promise.all([...writes, tx.done]);
  return existing ?? pdf;
}

export async function removeMaterial(id: string) {
  const db = await getDatabase();
  await db.delete('materials', id);
}
