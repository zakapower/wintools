'use client'

import { memo } from 'react'
import { Trash2 } from 'lucide-react'
import { MAX_VOLUMES, MIN_VOLUMES } from '@/lib/diskVolumes'
import type { DiskVolume } from '@/lib/types'
import { DeferredTextInput } from '../DeferredField'

type Props = {
  volumes: DiskVolume[]
  flash: boolean
  t: (ru: string, en: string) => string
  onUpdateVolume: (index: number, patchVol: Partial<DiskVolume>) => void
  onAddVolume: () => void
  onRemoveVolume: (index: number) => void
}

export const VolumesSection = memo(function VolumesSection({
  volumes,
  flash,
  t,
  onUpdateVolume,
  onAddVolume,
  onRemoveVolume,
}: Props) {
  return (
    <div id="field-volumes" className={`field${flash ? ' field--flash' : ''}`}>
      <div className="field__label">{t('Разделы (2-5)', 'Volumes (2-5)')}</div>
      <div className="volume-list">
        {volumes.map((vol, index) => {
          const isLast = index === volumes.length - 1
          const isFirst = index === 0
          return (
            <div key={index} className="volume-row">
              <label className="volume-row__letter">
                <span className="field__label">{t('Буква', 'Letter')}</span>
                {isFirst ? (
                  <input
                    className="field__control"
                    value="C"
                    disabled
                    readOnly
                  />
                ) : (
                  <DeferredTextInput
                    className="field__control"
                    value={vol.letter}
                    maxLength={1}
                    onCommit={(v) =>
                      onUpdateVolume(index, {
                        letter: v.toUpperCase().slice(0, 1) || vol.letter,
                      })
                    }
                  />
                )}
              </label>
              <label className="volume-row__label">
                <span className="field__label">{t('Метка', 'Label')}</span>
                <DeferredTextInput
                  className="field__control"
                  value={vol.label}
                  onCommit={(v) => onUpdateVolume(index, { label: v })}
                />
              </label>
              <label className="volume-row__size">
                <span className="field__label">
                  {isLast ? t('Размер', 'Size') : t('Размер (ГБ)', 'Size (GB)')}
                </span>
                {isLast ? (
                  <input
                    className="field__control"
                    value={t('остаток', 'remainder')}
                    disabled
                    readOnly
                  />
                ) : (
                  <DeferredTextInput
                    className="field__control"
                    inputMode="numeric"
                    value={vol.sizeGb == null ? '' : String(vol.sizeGb)}
                    onCommit={(v) => {
                      const trimmed = v.trim()
                      if (!trimmed) {
                        onUpdateVolume(index, { sizeGb: null })
                        return
                      }
                      const n = Number(trimmed)
                      onUpdateVolume(index, {
                        sizeGb: Number.isFinite(n) ? n : null,
                      })
                    }}
                  />
                )}
              </label>
              <div className="volume-row__actions">
                <span className="field__label" aria-hidden>
                  {'\u00a0'}
                </span>
                {!isFirst && volumes.length > MIN_VOLUMES ? (
                  <button
                    type="button"
                    className="volume-row__remove"
                    onClick={() => onRemoveVolume(index)}
                    aria-label={t('Убрать', 'Remove')}
                  >
                    <Trash2 size={18} strokeWidth={2} aria-hidden />
                  </button>
                ) : (
                  <span className="volume-row__remove-slot" aria-hidden />
                )}
              </div>
            </div>
          )
        })}
      </div>
      {volumes.length < MAX_VOLUMES && (
        <button
          type="button"
          className="btn btn--ghost volume-list__add"
          onClick={onAddVolume}
        >
          {t('Добавить раздел', 'Add volume')}
        </button>
      )}
    </div>
  )
})
