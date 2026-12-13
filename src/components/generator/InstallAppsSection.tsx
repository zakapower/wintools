'use client'

import { memo, useMemo, useState } from 'react'
import { INSTALL_APP_CATALOG, type InstallAppId } from '@/lib/installApps'
import {
  INSTALL_APP_CATEGORIES,
  installAppCategory,
  type InstallAppCategoryId,
} from '@/lib/installAppCategories'
import type { Lang } from '@/lib/lang'
import type { DiskMode, DiskVolume } from '@/lib/types'
import { DeferredTextInput } from '../DeferredField'
import { FieldSelect } from '../FieldSelect'
import { TruncTipText } from '../TruncTipText'

type Props = {
  lang: Lang
  t: (ru: string, en: string) => string
  diskMode: DiskMode
  volumes: DiskVolume[]
  installDrive: string
  installAppsCount: number
  installAppsSet: ReadonlySet<InstallAppId>
  flashInstallDrive: boolean
  onChangeInstallDrive: (drive: string) => void
  onToggleInstall: (id: InstallAppId) => void
  onInstallMany: (ids: InstallAppId[]) => void
  onClearMany: (ids: InstallAppId[]) => void
}

export const InstallAppsSection = memo(function InstallAppsSection({
  lang,
  t,
  diskMode,
  volumes,
  installDrive,
  installAppsCount,
  installAppsSet,
  flashInstallDrive,
  onChangeInstallDrive,
  onToggleInstall,
  onInstallMany,
  onClearMany,
}: Props) {
  const [installCat, setInstallCat] = useState<InstallAppCategoryId>('all')

  const installAppsInCat = useMemo(
    () =>
      installCat === 'all'
        ? INSTALL_APP_CATALOG
        : INSTALL_APP_CATALOG.filter(
            (a) => installAppCategory(a.id) === installCat,
          ),
    [installCat],
  )

  const driveOptions = useMemo(
    () =>
      volumes
        .map((v) => v.letter.toUpperCase())
        .filter((L, i, arr) => /^[A-Z]$/.test(L) && arr.indexOf(L) === i)
        .map((L) => ({
          value: L,
          label:
            L === 'C'
              ? t('C: (путь по умолчанию)', 'C: (default path)')
              : `${L}:\\Apps`,
        })),
    [volumes, t],
  )

  return (
    <section id="apps" className="block">
      <h2 className="block__title">{t('Приложения', 'Apps')}</h2>
      {installAppsCount > 0 && (
        <p className="field__hint">
          {t(
            'Установка через winget при первом входе. Нужен интернет; без сети Windows всё равно загрузится, программы можно поставить позже.',
            'Installed via winget on first sign-in. Internet required; without a network Windows still finishes setup and you can install apps later.',
          )}
        </p>
      )}
      {diskMode === 'wipe0' && installAppsCount > 0 && (
        <div
          className={`field${flashInstallDrive ? ' field--flash' : ''}`}
          id="field-install-drive"
        >
          <span className="field__label">
            {t('Куда ставить программы', 'Install apps to')}
          </span>
          <FieldSelect
            aria-label={t('Куда ставить программы', 'Install apps to')}
            value={installDrive}
            options={driveOptions}
            onChange={onChangeInstallDrive}
          />
        </div>
      )}
      {diskMode === 'interactive' && installAppsCount > 0 && (
        <div
          className={`field${flashInstallDrive ? ' field--flash' : ''}`}
          id="field-install-drive"
        >
          <span className="field__label">
            {t('Диск для программ (буква)', 'Apps install drive (letter)')}
          </span>
          <DeferredTextInput
            className="field__control"
            value={installDrive}
            onCommit={(v) => onChangeInstallDrive(v.toUpperCase().slice(0, 1))}
            maxLength={1}
            aria-label={t(
              'Диск для программ (буква)',
              'Apps install drive (letter)',
            )}
          />
          <span className="field__hint">
            {t(
              'Буква раздела, куда Setup поставит Windows (обычно C).',
              'Letter of the volume where Setup installs Windows (usually C).',
            )}
          </span>
        </div>
      )}
      <div className="apps-toolbar">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onInstallMany(installAppsInCat.map((a) => a.id))}
        >
          {t('Добавить все', 'Select all')}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onClearMany(installAppsInCat.map((a) => a.id))}
        >
          {t('Убрать все', 'Deselect all')}
        </button>
      </div>
      <div className="apps-cats" aria-label={t('Категории', 'Categories')}>
        {INSTALL_APP_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={installCat === cat.id}
            className={
              installCat === cat.id
                ? 'apps-cats__btn apps-cats__btn--active'
                : 'apps-cats__btn'
            }
            onClick={() => setInstallCat(cat.id)}
          >
            {lang === 'ru' ? cat.ru : cat.en}
          </button>
        ))}
      </div>
      <div className="choices choices--apps">
        {installAppsInCat.map((app) => {
          const label = lang === 'ru' ? app.labelRu : app.labelEn
          const checked = installAppsSet.has(app.id)
          return (
            <label
              key={app.id}
              className={`choice${checked ? ' choice--checked' : ''}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleInstall(app.id)}
              />
              <span className="choice__mark" aria-hidden />
              <TruncTipText className="choice__text" text={label} />
            </label>
          )
        })}
      </div>
    </section>
  )
})
