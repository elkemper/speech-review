import { describe, expect, it } from 'vitest'
import { buildTranscript } from '../src/shared/transcript'
import { searchTranscript } from '../src/shared/transcriptSearch'
import { buildTranscriptText, defaultTranscriptFileName } from '../src/shared/transcriptExport'
import type { RawWord, Transcript } from '../src/shared/types'

function makeTranscript(entries: Array<[number, number, string]>): Transcript {
  const raw: RawWord[] = entries.map(([start_sample, end_sample, word]) => ({
    start_sample,
    end_sample,
    word
  }))
  return buildTranscript(raw, { sampleRate: 1000 })
}

const sample = makeTranscript([
  [0, 400, 'Привет,'],
  [400, 800, 'мир.'],
  [2500, 3000, 'Второй'],
  [3000, 3500, 'Ёжик'],
  [3500, 4000, 'привет']
])

describe('transcript search', () => {
  it('matches case-insensitively and ignores punctuation', () => {
    expect(searchTranscript(sample.segments, sample.words, 'мир')).toEqual([
      { segmentId: 0, wordIds: [1] }
    ])
    expect(searchTranscript(sample.segments, sample.words, 'ПРИВ')).toEqual([
      { segmentId: 0, wordIds: [0] },
      { segmentId: 1, wordIds: [4] }
    ])
  })

  it('treats ё as е', () => {
    expect(searchTranscript(sample.segments, sample.words, 'ежик')).toEqual([
      { segmentId: 1, wordIds: [3] }
    ])
    expect(searchTranscript(sample.segments, sample.words, 'ЁЖ')).toEqual([
      { segmentId: 1, wordIds: [3] }
    ])
  })

  it('matches several tokens across consecutive words of one phrase', () => {
    expect(searchTranscript(sample.segments, sample.words, 'второй ежик')).toEqual([
      { segmentId: 1, wordIds: [2, 3] }
    ])
    expect(searchTranscript(sample.segments, sample.words, 'втор еж')).toEqual([
      { segmentId: 1, wordIds: [2, 3] }
    ])
  })

  it('does not match across phrase boundaries', () => {
    expect(searchTranscript(sample.segments, sample.words, 'мир второй')).toEqual([])
  })

  it('ignores empty and punctuation-only queries', () => {
    expect(searchTranscript(sample.segments, sample.words, '')).toEqual([])
    expect(searchTranscript(sample.segments, sample.words, '   ')).toEqual([])
    expect(searchTranscript(sample.segments, sample.words, '...')).toEqual([])
  })

  it('searches only the provided phrases', () => {
    expect(
      searchTranscript([sample.segments[1]], sample.words, 'привет')
    ).toEqual([{ segmentId: 1, wordIds: [4] }])
  })
})

describe('transcript text export', () => {
  it('exports one phrase per line without timestamps', () => {
    expect(buildTranscriptText(sample, { withTimestamps: false })).toBe(
      'Привет, мир.\nВторой Ёжик привет\n'
    )
  })

  it('prefixes every phrase line with its start timecode', () => {
    expect(buildTranscriptText(sample, { withTimestamps: true })).toBe(
      '[0:00] Привет, мир.\n[0:02] Второй Ёжик привет\n'
    )
  })

  it('keeps hour-long timecodes readable', () => {
    const long = makeTranscript([[3661000, 3661500, 'Поздно.']])
    expect(buildTranscriptText(long, { withTimestamps: true })).toBe(
      '[1:01:01] Поздно.\n'
    )
  })

  it('returns an empty string for an empty transcript', () => {
    const empty = buildTranscript([], { sampleRate: 1000 })
    expect(buildTranscriptText(empty, { withTimestamps: true })).toBe('')
    expect(buildTranscriptText(empty, { withTimestamps: false })).toBe('')
  })
})

describe('default transcript file name', () => {
  it('uses the localized transcript word and the video file stem', () => {
    expect(defaultTranscriptFileName('webinar.mp4', 'транскрипт')).toBe(
      'транскрипт_webinar'
    )
    expect(defaultTranscriptFileName('my.webinar.mov', 'transcript')).toBe(
      'transcript_my.webinar'
    )
  })

  it('falls back to the transcript word when there is no video name', () => {
    expect(defaultTranscriptFileName('', 'транскрипт')).toBe('транскрипт')
    expect(defaultTranscriptFileName('.mp4', 'transcript')).toBe('transcript')
  })
})
