const fetch = require('node-fetch');

const DICTIONARY_API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en';

/**
 * Fetch word data from the Free Dictionary API.
 * Returns enriched word data or throws a descriptive error.
 */
async function fetchWordDefinition(word) {
  const url = `${DICTIONARY_API_BASE}/${encodeURIComponent(word.trim().toLowerCase())}`;

  let response;
  try {
    response = await fetch(url, { timeout: 8000 });
  } catch (networkError) {
    throw new Error('Unable to reach the dictionary service. Please check your connection.');
  }

  if (response.status === 404) {
    throw new Error(`"${word}" was not found in the dictionary. Check the spelling and try again.`);
  }

  if (!response.ok) {
    throw new Error(`Dictionary API returned an unexpected error (HTTP ${response.status}).`);
  }

  const data = await response.json();

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No definition found for "${word}".`);
  }

  return parseWordData(data[0], word);
}

/**
 * Transform raw API response into our internal shape.
 * We flatten meanings into a clean definitions array.
 */
function parseWordData(entry, originalWord) {
  const definitions = [];

  for (const meaning of (entry.meanings || [])) {
    for (const def of (meaning.definitions || []).slice(0, 3)) {
      definitions.push({
        partOfSpeech: meaning.partOfSpeech || '',
        definition: def.definition || '',
        example: def.example || '',
      });
      if (definitions.length >= 5) break; // cap at 5 definitions total
    }
    if (definitions.length >= 5) break;
  }

  if (definitions.length === 0) {
    throw new Error(`No usable definitions found for "${originalWord}".`);
  }

  // Prefer the API's canonical word form; fall back to what the user typed
  const word = (entry.word || originalWord).toLowerCase().trim();

  // Find the first phonetic text we can use
  const phonetic =
    entry.phonetic ||
    (entry.phonetics || []).find(p => p.text)?.text ||
    '';

  return { word, phonetic, definitions };
}

module.exports = { fetchWordDefinition };
