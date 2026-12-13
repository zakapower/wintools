'use client'

import { memo, useMemo } from 'react'
import { Download } from 'lucide-react'
import type { ConfigError } from '@/lib/buildUnattendXml'
import { INSTALL_APP_CATALOG, type InstallAppId } from '@/lib/installApps'
import type { Lang } from '@/lib/lang'
import { APP_CATALOG, type KeepAppId, type UnattendConfig } from '@/lib/types'

type Props = {
  cfg: UnattendConfig
  lang: Lang
  t: (ru: string, en: string) => string
  keepAppsSet: ReadonlySet<KeepAppId>
  installAppsSet: ReadonlySet<InstallAppId>
  clientErrors: ConfigError[]
  error: string | null
  onGoToError: (targetId: string) => void
  onDownload: () => void
}

export const SummarySection = memo(function SummarySection({
  cfg,
  lang,
  t,
  keepAppsSet,
  installAppsSet,
  clientErrors,
  error,
  onGoToError,
  onDownload,
}: Props) {
  const keptApps = useMemo(
    () => APP_CATALOG.filter((a) => keepAppsSet.has(a.id)),
    [keepAppsSet],
  )
  const selectedInstallApps = useMemo(
    () => INSTALL_APP_CATALOG.filter((a) => installAppsSet.has(a.id)),
    [installAppsSet],
  )

  const tweakLabels = useMemo(() => {
    const list: Array<string | null> = [
      cfg.disableWidgets ? t('Виджеты выкл.', 'Widgets off') : null,
      cfg.disableConsumerFeatures
        ? t('Меньше предложений', 'Fewer suggestions')
        : null,
      cfg.disableTelemetry ? t('Телеметрия↓', 'Telemetry↓') : null,
      cfg.showFileExtensions
        ? t('Расширения файлов', 'File extensions')
        : null,
      cfg.showHiddenFiles ? t('Скрытые файлы', 'Hidden files') : null,
      cfg.taskbarSearchHidden ? t('Поиск скрыт', 'Search hidden') : null,
      cfg.taskbarAlignLeft ? t('Панель слева', 'Taskbar left') : null,
      cfg.taskbarHideTaskView ? t('Без Task View', 'No Task View') : null,
      cfg.taskbarHideChat ? t('Без чата', 'No chat') : null,
      cfg.taskbarHideWidgets
        ? t('Виджеты на панели скрыты', 'Taskbar widgets hidden')
        : null,
      cfg.taskbarShowSeconds ? t('Секунды на часах', 'Clock seconds') : null,
      cfg.taskbarEndTask ? t('End task', 'End task') : null,
      cfg.disableGameDvr ? t('Game DVR выкл.', 'Game DVR off') : null,
      cfg.enableLongPaths ? t('Длинные пути', 'Long paths') : null,
      cfg.numLockOn ? 'NumLock' : null,
      cfg.disableOneDrive ? t('Без OneDrive', 'No OneDrive') : null,
      cfg.disableHibernation ? t('Без гибернации', 'No hibernation') : null,
      cfg.darkTheme ? t('Тёмная тема', 'Dark theme') : null,
      cfg.classicContextMenu
        ? t('Классическое меню ПКМ', 'Classic context menu')
        : null,
      cfg.disableCopilot ? t('Copilot выкл.', 'Copilot off') : null,
      cfg.disableRecall ? t('Recall выкл.', 'Recall off') : null,
      cfg.disableStartAds ? t('Без рекламы в Пуске', 'No Start ads') : null,
      cfg.highPerformance
        ? t('Высокая производительность', 'High performance')
        : null,
      cfg.disableBitLocker ? t('BitLocker выкл.', 'BitLocker off') : null,
      cfg.expressPrivacy === 'disable-all'
        ? t('Минимум данных', 'Minimize data')
        : t('Приватность по умолчанию', 'Default privacy'),
    ]
    return list.filter((x): x is string => Boolean(x))
  }, [cfg, t])

  return (
    <section id="download" className="block block--download">
      <h2 className="block__title">
        {t('Обзор и скачивание', 'Review & download')}
      </h2>
      <div className="summary">
        <section className="summary__group">
          <h3 className="summary__group-title">
            {t('Язык и регион', 'Language & region')}
          </h3>
          <dl className="summary__list">
            <div className="summary__row">
              <dt>{t('Язык Windows', 'Windows language')}</dt>
              <dd>{cfg.language}</dd>
            </div>
            <div className="summary__row">
              <dt>{t('Раскладки', 'Keyboards')}</dt>
              <dd>
                {cfg.keyboards
                  .map((k) =>
                    k === 'ru'
                      ? t('Русская', 'Russian')
                      : t('English', 'English'),
                  )
                  .join(', ')}
              </dd>
            </div>
            <div className="summary__row">
              <dt>{t('Часовой пояс', 'Time zone')}</dt>
              <dd>
                {cfg.timezone === 'Russian Standard Time'
                  ? t('Москва (UTC+3)', 'Moscow (UTC+3)')
                  : cfg.timezone}
              </dd>
            </div>
          </dl>
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">
            {t('Редакция и ключ', 'Edition & key')}
          </h3>
          <dl className="summary__list">
            <div className="summary__row">
              <dt>{t('Редакция', 'Edition')}</dt>
              <dd>Windows 11 {cfg.edition}</dd>
            </div>
            <div className="summary__row">
              <dt>{t('Ключ продукта', 'Product key')}</dt>
              <dd>
                {cfg.productKeyMode === 'none'
                  ? t('Без ключа', 'No key')
                  : t('Свой ключ', 'Custom key')}
              </dd>
            </div>
          </dl>
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">{t('Диск', 'Disk')}</h3>
          <dl className="summary__list">
            <div className="summary__row">
              <dt>{t('Режим', 'Mode')}</dt>
              <dd>
                {cfg.diskMode === 'wipe0'
                  ? t(
                      'Стереть системный диск и разметить',
                      'Wipe internal disk and partition',
                    )
                  : t('Раздел вручную в Setup', 'Pick partition in Setup')}
              </dd>
            </div>
            {cfg.diskMode === 'wipe0' && (
              <div className="summary__row summary__row--stack">
                <dt>{t('Разделы', 'Volumes')}</dt>
                <dd>
                  <ul className="summary__apps">
                    {cfg.volumes.map((v, i) => (
                      <li key={i}>
                        {i === cfg.volumes.length - 1
                          ? t(
                              `${v.letter}: остаток «${v.label}»`,
                              `${v.letter}: remainder “${v.label}”`,
                            )
                          : t(
                              `${v.letter}: ${v.sizeGb ?? '-'} ГБ «${v.label}»`,
                              `${v.letter}: ${v.sizeGb ?? '-'} GB “${v.label}”`,
                            )}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            {cfg.installApps.length > 0 && (
              <div className="summary__row">
                <dt>{t('Программы', 'Apps path')}</dt>
                <dd>
                  {cfg.installDrive === 'C'
                    ? t('C: (по умолчанию)', 'C: (default)')
                    : `${cfg.installDrive}:\\Apps`}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">
            {t('Компьютер и пользователь', 'Computer & user')}
          </h3>
          <dl className="summary__list">
            <div className="summary__row">
              <dt>{t('Имя ПК', 'PC name')}</dt>
              <dd>{cfg.computerName || '-'}</dd>
            </div>
            <div className="summary__row">
              <dt>{t('Пользователь', 'User')}</dt>
              <dd>
                {cfg.userName || '-'}
                {cfg.userName
                  ? cfg.primaryUserAdmin
                    ? t(' (админ)', ' (admin)')
                    : t(' (обычный)', ' (standard)')
                  : ''}
              </dd>
            </div>
            {cfg.extraUserEnabled ? (
              <div className="summary__row">
                <dt>{t('Второй пользователь', 'Second user')}</dt>
                <dd>
                  {cfg.extraUserName || '-'}
                  {cfg.extraUserName
                    ? cfg.extraUserAdmin
                      ? t(' (админ)', ' (admin)')
                      : t(' (обычный)', ' (standard)')
                    : ''}
                </dd>
              </div>
            ) : null}
            <div className="summary__row">
              <dt>{t('Пароль', 'Password')}</dt>
              <dd>
                {cfg.password
                  ? t('Задан', 'Set')
                  : t('Без пароля', 'No password')}
              </dd>
            </div>
            <div className="summary__row">
              <dt>{t('Автологин', 'Auto logon')}</dt>
              <dd>
                {cfg.autoLogon !== false
                  ? t('Один раз после установки', 'Once after setup')
                  : t('Отключён', 'Disabled')}
              </dd>
            </div>
          </dl>
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">
            {t('Системные приложения', 'System apps')}
          </h3>
          {keptApps.length === 0 ? (
            <p className="summary__empty">
              {t(
                'Ничего не отмечено: снять всё из списка',
                'Nothing checked: remove everything in the list',
              )}
            </p>
          ) : (
            <ul className="summary__apps">
              {keptApps.map((a) => (
                <li key={a.id}>{lang === 'ru' ? a.labelRu : a.labelEn}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">{t('Приложения', 'Apps')}</h3>
          {selectedInstallApps.length === 0 ? (
            <p className="summary__empty">{t('Не выбрано', 'None selected')}</p>
          ) : (
            <ul className="summary__apps">
              {selectedInstallApps.map((a) => (
                <li key={a.id}>{lang === 'ru' ? a.labelRu : a.labelEn}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="summary__group">
          <h3 className="summary__group-title">{t('Твики', 'Tweaks')}</h3>
          <ul className="summary__apps">
            {tweakLabels.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </section>
      </div>
      {clientErrors.length > 0 ? (
        <ul className="form-error" role="alert">
          {clientErrors.map((err, i) => (
            <li key={`${err.targetId}-${i}`}>
              <button
                type="button"
                className="form-error__link"
                onClick={() => onGoToError(err.targetId)}
              >
                {err.message}
              </button>
            </li>
          ))}
        </ul>
      ) : error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        className={`btn${clientErrors.length > 0 ? ' btn--muted' : ''}`}
        aria-disabled={clientErrors.length > 0 || undefined}
        onClick={onDownload}
      >
        <Download size={18} strokeWidth={2.25} aria-hidden />
        {t('Скачать autounattend.xml', 'Download autounattend.xml')}
      </button>
    </section>
  )
})
