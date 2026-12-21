import { app, BrowserWindow, dialog } from 'electron'
import { rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buildCsv } from '@shared/exportCsv'
import { buildTranscriptText } from '@shared/transcriptExport'
import { translate } from '@shared/i18n'
import { countDefects } from '@shared/defects'
import type { ExportRequest, TranscriptExportRequest } from '@shared/types'
import { currentUiLanguage } from './uiLanguage'

function safeName(name: unknown, fallback = 'webinar'): string {
  const value = typeof name === 'string' ? name : ''
  return value.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim() || fallback
}

export async function exportProject(
  window: BrowserWindow | null,
  request: ExportRequest
): Promise<string | null> {
  const { project, defects, marks, format, exportSettings } = request
  const filename = `${safeName(project.name)}-defects.${format}`
  const options = {
    title: translate(currentUiLanguage(), 'dialog.exportDefects'),
    defaultPath: join(app.getPath('downloads'), filename),
    filters:
      format === 'csv'
        ? [{ name: 'CSV', extensions: ['csv'] }]
        : [{ name: 'JSON', extensions: ['json'] }]
  }

  const result = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options)
  if (result.canceled || !result.filePath) return null

  if (format === 'csv') {
    await writeFile(result.filePath, buildCsv(defects, exportSettings), 'utf8')
  } else {
    const payload = {
      exportedAt: new Date().toISOString(),
      project: {
        id: project.id,
        name: project.name,
        video: project.video.path,
        duration: project.duration,
        language: project.language,
        modelId: project.modelId,
        createdAt: project.createdAt
      },
      counts: countDefects(defects),
      defects,
      cuts: request.cuts ?? [],
      marks
    }
    await writeFile(result.filePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  }

  return result.filePath
}

export async function exportTranscript(
  window: BrowserWindow | null,
  request: TranscriptExportRequest
): Promise<string | null> {
  const requestedName =
    request.fileName ??
    (request as Partial<TranscriptExportRequest> & { projectName?: string }).projectName ??
    ''
  const base = safeName(requestedName, 'transcript')
  const filename = base.toLowerCase().endsWith('.txt') ? base : `${base}.txt`
  const options = {
    title: translate(currentUiLanguage(), 'dialog.exportTranscript'),
    defaultPath: join(app.getPath('downloads'), filename),
    filters: [{ name: 'Text', extensions: ['txt'] }]
  }

  const result = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options)
  if (result.canceled || !result.filePath) return null

  const text = buildTranscriptText(request.transcript, {
    withTimestamps: request.withTimestamps
  })
  const temporary = `${result.filePath}.tmp`
  await writeFile(temporary, text, 'utf8')
  await rename(temporary, result.filePath)
  return result.filePath
}
