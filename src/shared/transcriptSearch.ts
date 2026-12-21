import { normalizeWord } from './transcript'
import type { Segment, Word } from './types'

export interface TranscriptSearchMatch {
  segmentId: number
  wordIds: number[]
}

/**
 * Finds words matching a query within transcript phrases. Matching is
 * case-insensitive, ignores punctuation and treats ё as е. A single token may
 * match inside a word; several whitespace-separated tokens must cover
 * consecutive words of the same phrase. Matches never span phrase boundaries.
 */
export function searchTranscript(
  segments: Segment[],
  words: Word[],
  query: string
): TranscriptSearchMatch[] {
  const tokens = query
    .trim()
    .split(/\s+/u)
    .map(normalizeWord)
    .filter((token) => token.length > 0)
  if (tokens.length === 0) return []

  const wordById = new Map(words.map((word) => [word.id, word]))
  const matches: TranscriptSearchMatch[] = []

  for (const segment of segments) {
    const segmentWords: Word[] = []
    for (const wordId of segment.wordIds) {
      const word = wordById.get(wordId)
      if (word) segmentWords.push(word)
    }

    let index = 0
    while (index + tokens.length <= segmentWords.length) {
      let matched = true
      for (let offset = 0; offset < tokens.length; offset++) {
        if (!segmentWords[index + offset].normalized.includes(tokens[offset])) {
          matched = false
          break
        }
      }
      if (matched) {
        matches.push({
          segmentId: segment.id,
          wordIds: segmentWords
            .slice(index, index + tokens.length)
            .map((word) => word.id)
        })
        index += tokens.length
      } else {
        index++
      }
    }
  }

  return matches
}
