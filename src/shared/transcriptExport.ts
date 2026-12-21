import { formatTimecode } from './format'
import type { Transcript } from './types'

export interface TranscriptExportOptions {
  withTimestamps: boolean
}

/**
 * Default export name: the localized word for «transcript», an underscore and
 * the video file name without its extension.
 */
export function defaultTranscriptFileName(
  videoName: string,
  transcriptWord: string
): string {
  const dot = videoName.lastIndexOf('.')
  const base = (dot >= 0 ? videoName.slice(0, dot) : videoName).trim()
  return base ? `${transcriptWord}_${base}` : transcriptWord
}

/**
 * Plain-text transcript export. The phrase segmentation and line breaks match
 * the transcript view: every segment is one line. With timestamps each line is
 * prefixed with the phrase start time in brackets.
 */
export function buildTranscriptText(
  transcript: Transcript,
  options: TranscriptExportOptions
): string {
  if (transcript.segments.length === 0) return ''
  const lines = transcript.segments.map((segment) => {
    const text = segment.text.trim()
    return options.withTimestamps
      ? `[${formatTimecode(segment.start)}] ${text}`
      : text
  })
  return `${lines.join('\n')}\n`
}
