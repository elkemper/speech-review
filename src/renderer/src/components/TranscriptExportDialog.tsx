import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { defaultTranscriptFileName } from '@shared/transcriptExport'
import { useApp } from '../store'
import { useT } from '../i18n'

export default function TranscriptExportDialog({ onClose }: { onClose: () => void }) {
  const project = useApp((state) => state.project)
  const notify = useApp((state) => state.notify)
  const t = useT()
  const [name, setName] = useState(() =>
    defaultTranscriptFileName(project?.video.name ?? '', t('transcript.defaultName'))
  )
  const [withTimestamps, setWithTimestamps] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  const transcript = project?.transcript
  if (!transcript) return null

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    const fileName = name.trim()
    if (!fileName || busy) return
    setBusy(true)
    try {
      const path = await window.api.exportTranscript({
        fileName,
        transcript,
        withTimestamps
      })
      if (path) {
        notify(t('transcript.exported', { path }), 'success')
        onClose()
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) onClose()
      }}
    >
      <form
        className="modal transcript-export-modal"
        onSubmit={(event) => void submit(event)}
      >
        <header className="modal-head">
          <h2>{t('transcript.exportTitle')}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={busy}
            title={t('common.close')}
          >
            ×
          </button>
        </header>

        <div className="modal-body transcript-export-body">
          <label className="field">
            <span>{t('transcript.exportName')}</span>
            <input
              autoFocus
              type="text"
              value={name}
              spellCheck={false}
              onChange={(event) => setName(event.target.value)}
              onFocus={(event) => event.target.select()}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={withTimestamps}
              onChange={(event) => setWithTimestamps(event.target.checked)}
            />
            {t('transcript.exportWithTimestamps')}
          </label>
        </div>

        <footer className="modal-foot">
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            className="btn primary"
            disabled={busy || name.trim() === ''}
          >
            {t('transcript.export')}
          </button>
        </footer>
      </form>
    </div>
  )
}
