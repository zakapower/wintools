'use client'

import { memo, useMemo, useState } from 'react'
import { APP_CATALOG, type KeepAppId } from '@/lib/types'
import {
  SYSTEM_APP_CATEGORIES,
  systemAppCategory,
  type SystemAppCategoryId,
} from '@/lib/systemAppCategories'
import type { Lang } from '@/lib/lang'
import { TruncTipText } from '../TruncTipText'

type Props = {
  lang: Lang
  t: (ru: string, en: string) => string
  keepAppsSet: ReadonlySet<KeepAppId>
  onToggleKeep: (id: KeepAppId) => void
  onKeepMany: (ids: KeepAppId[]) => void
  onClearMany: (ids: KeepAppId[]) => void
}

export const SystemAppsSection = memo(function SystemAppsSection({
  lang,
  t,
  keepAppsSet,
  onToggleKeep,
  onKeepMany,
  onClearMany,
}: Props) {
  const [systemCat, setSystemCat] = useState<SystemAppCategoryId>('all')

  const systemAppsInCat = useMemo(
    () =>
      systemCat === 'all'
        ? APP_CATALOG
        : APP_CATALOG.filter((a) => systemAppCategory(a.id) === systemCat),
    [systemCat],
  )

  return (
    <section id="system-apps" className="block">
      <h2 className="block__title">
        {t('Системные приложения', 'System apps')}
      </h2>
      <div className="apps-toolbar">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onKeepMany(systemAppsInCat.map((a) => a.id))}
        >
          {t('Добавить все', 'Select all')}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onClearMany(systemAppsInCat.map((a) => a.id))}
        >
          {t('Убрать все', 'Deselect all')}
        </button>
      </div>
      <div className="apps-cats" aria-label={t('Категории', 'Categories')}>
        {SYSTEM_APP_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={systemCat === cat.id}
            className={
              systemCat === cat.id
                ? 'apps-cats__btn apps-cats__btn--active'
                : 'apps-cats__btn'
            }
            onClick={() => setSystemCat(cat.id)}
          >
            {lang === 'ru' ? cat.ru : cat.en}
          </button>
        ))}
      </div>
      <div className="choices choices--apps">
        {systemAppsInCat.map((app) => {
          const label = lang === 'ru' ? app.labelRu : app.labelEn
          const checked = keepAppsSet.has(app.id)
          return (
            <label
              key={app.id}
              className={`choice${checked ? ' choice--checked' : ''}${app.locked ? ' choice--disabled' : ''}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={app.locked}
                onChange={() => onToggleKeep(app.id)}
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
