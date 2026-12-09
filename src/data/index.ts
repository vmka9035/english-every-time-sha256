import deckJson from './deck.json';
import { loadDeck } from '../lib/deck';

export const deck = loadDeck(deckJson);

if (deck.invalid.length > 0) {
  console.warn(`Skipped ${deck.invalid.length} invalid deck entries.`);
}
