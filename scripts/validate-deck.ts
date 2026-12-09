import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadDeck } from '../src/lib/deck';

const defaultPath = fileURLToPath(new URL('../src/data/deck.json', import.meta.url));
const deckPath = process.argv[2] ?? defaultPath;

let raw: unknown;

try {
  raw = JSON.parse(readFileSync(deckPath, 'utf8'));
} catch (error) {
  console.error(`Cannot read deck at ${deckPath}:`, error);
  process.exit(1);
}

if (!Array.isArray(raw)) {
  console.error('Deck must be a JSON array of words.');
  process.exit(1);
}

const { words, invalid } = loadDeck(raw);

if (invalid.length > 0) {
  console.error(`Deck validation failed: ${invalid.length} invalid or duplicate entries.`);

  for (const [index, entry] of invalid.entries()) {
    console.error(`  [${index}] ${JSON.stringify(entry)}`);
  }

  process.exit(1);
}

if (words.length === 0) {
  console.error('Deck is empty.');
  process.exit(1);
}

console.log(`Deck OK: ${words.length} words.`);
