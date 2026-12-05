import { pdfVocabulary } from '@/content/pdf-vocabulary';
import type { Card } from '@/types';
import type { StudyPage } from './pdf-text';

type Lexicon = Record<string, [string, string]>;
type Term = Pick<Card, 'de' | 'vi' | 'article' | 'plural'>;

export interface DraftCard extends Card {
  selected: boolean;
  origin: 'pdf' | 'course' | 'dictionary' | 'manual';
}

const filler = new Set((
  'und oder aber als also denn wie was wo wer wen wem wessen wann welche welcher welches warum wieso mit ' +
  'auf aus an bei zu von nach zum zur über unter vor hinter neben zwischen ohne durch um für im am ins ' +
  'ein eine einen einem einer eines dem den der die das des kein keine nicht noch gar sehr so sich uns ' +
  'mich dich ihm ihr ihn ihnen ich du er sie es wir euch man mein meine dein deine sein seine ihre unser ' +
  'diese dieser dieses dort hier bitte wir kapitel lektion inhalt inhaltsverzeichnis seite nummer anhang ' +
  'impressum abbildung übungsbuch arbeitsbuch kursbuch audio track übung ergänzen verbinden ankreuzen ' +
  'hören lesen schreiben sprechen markieren ordnen wiederholen vergleichen beispiel copyright'
).split(' '));

const aliases = new Map<string, Term>();
const nounAliases = new Map<string, Term>();
const keyFor = (value: string) => value.normalize('NFC').toLocaleLowerCase('de').replace(/[^\p{L}\s-]/gu, '').replace(/\s+/g, ' ').trim();

for (const entry of pdfVocabulary) {
  const { variants, ...term } = entry;
  for (const value of [term.de, ...variants, ...(term.plural ? [term.plural] : [])]) {
    const key = keyFor(value);
    if (!aliases.has(key)) aliases.set(key, term);
    if (term.article && !nounAliases.has(key)) nounAliases.set(key, term);
  }
}

const headerPattern = /^(?:(der|die|das)\s+)?([\p{L}][\p{L} -]{1,55}?)\s*(?:[–—:=]|\s-\s|\t)\s*(.{2,100})$/iu;
const vietnamese = /[ăâđêôơưạ-ỹàảãáằắẳẵặầấẩẫậèéẻẽềếểễệìíỉĩòóỏõồốổỗộờớởỡợùúủũừứửữựỳýỷỹ]/iu;

function getArticle(value: string): Card['article'] {
  return value === 'der' || value === 'die' || value === 'das' ? value : undefined;
}

let lexiconRequest: Promise<Lexicon> | undefined;

async function getLexicon() {
  lexiconRequest ??= fetch('/lexicon/de-vi.json')
    .then((response) => {
      if (!response.ok) throw new Error('Không tải được từ điển.');
      return response.json() as Promise<Lexicon>;
    })
    .catch((error) => {
      lexiconRequest = undefined;
      throw error;
    });
  return lexiconRequest;
}

function lookup(word: string, lexicon: Lexicon, preferNoun = false): { term: Term; origin: DraftCard['origin'] } | undefined {
  const key = keyFor(word);
  const curated = (preferNoun ? nounAliases.get(key) : undefined) ?? aliases.get(key);
  if (curated) return { term: curated, origin: 'course' };
  const capitalized = key.charAt(0).toLocaleUpperCase('de') + key.slice(1);
  const exact = Object.hasOwn(lexicon, word) ? word : null;
  const flexible = /^[\p{Lu}]/u.test(word) && Object.hasOwn(lexicon, capitalized) ? capitalized : key;
  const head = exact ?? flexible;
  if (!Object.hasOwn(lexicon, head)) return;
  const [vi, article] = lexicon[head];
  return { term: { de: head, vi, article: getArticle(article) }, origin: 'dictionary' };
}

type Candidate = { card: Omit<DraftCard, 'id' | 'selected'>; score: number; count: number };

export async function suggestPdfCards(pages: StudyPage[], deckId: string): Promise<DraftCard[]> {
  const lexicon = await getLexicon();
  const candidates = new Map<string, Candidate>();
  const unknown = new Map<string, Omit<DraftCard, 'id' | 'selected'>>();

  function add(term: Term, page: number, origin: DraftCard['origin'], score: number, example?: string) {
    const key = keyFor(term.de);
    const previous = candidates.get(key);
    if (!previous || score > previous.score || (!previous.card.example && example && score === previous.score)) {
      candidates.set(key, { card: { ...term, sourcePage: page, example, origin }, score, count: (previous?.count ?? 0) + 1 });
    } else {
      previous.count++;
    }
  }

  for (const page of pages) {
    const parts = page.text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
    for (const part of parts) {
      const entry = headerPattern.exec(part);
      if (entry && vietnamese.test(entry[3]) && !vietnamese.test(entry[2])) {
        const known = lookup(entry[2], lexicon, Boolean(entry[1]))?.term;
        add({ de: entry[2], vi: entry[3].trim(), article: known?.article ?? getArticle(entry[1]), plural: known?.plural }, page.number, 'pdf', 15);
        continue;
      }
      const words = part.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? [];
      const example = words.length >= 4 && part.length <= 185 ? part : undefined;
      for (let index = 0; index < words.length; index++) {
        const word = words[index];
        let phraseLength = 0;
        for (let size = Math.min(5, words.length - index); size >= 2; size--) {
          const phrase = lookup(words.slice(index, index + size).join(' '), lexicon);
          if (!phrase) continue;
          add(phrase.term, page.number, phrase.origin, phrase.origin === 'course' ? 10 : 4, example);
          phraseLength = size;
          break;
        }
        if (phraseLength) {
          index += phraseLength - 1;
          continue;
        }

        const key = keyFor(word);
        if (key.length < 2 || key.length > 35 || filler.has(key) || vietnamese.test(word)) continue;
        const afterArticle = /^(der|die|das|den|dem|einen|eine|ein|einem|einer)$/i.test(words[index - 1] ?? '');
        const wordMatch = lookup(word, lexicon, afterArticle);
        if (wordMatch) {
          const { term, origin } = wordMatch;
          const score = (origin === 'course' ? 5 : 1)
            + (afterArticle && term.article ? 3 : 0)
            + (words.length <= 3 ? 1 : 0);
          add(term, page.number, origin, score, example);
        } else if (key.length >= 4 && !unknown.has(key) && unknown.size < 24) {
          unknown.set(key, { de: word, vi: '', origin: 'manual', example, sourcePage: page.number });
        }
      }
    }
  }

  const ranked = [...candidates.values()].sort((a, b) =>
    (b.score + Math.min(b.count, 4) / 2) - (a.score + Math.min(a.count, 4) / 2),
  );
  const suggestions = ranked.slice(0, 24).map(({ card }) => card);
  if (suggestions.length < 8) suggestions.push(...[...unknown.values()].slice(0, 8 - suggestions.length));
  return suggestions.map((card, index) => ({ ...card, id: deckId + '-' + index, selected: Boolean(card.vi) }));
}
