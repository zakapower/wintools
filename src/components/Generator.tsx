'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Check, RotateCcw, Upload } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { defaultConfig } from '@/lib/defaults'
import { buildUnattendXml, validateConfig } from '@/lib/buildUnattendXml'
import { decodeUnattendXml, parseUnattendXml } from '@/lib/parseUnattendXml'
import {
  APP_CATALOG,
  type DiskVolume,
  type KeepAppId,
  type InstallAppId,
  type UnattendConfig,
} from '@/lib/types'
import { FieldSelect } from './FieldSelect'
import { DeferredTextInput } from './DeferredField'
import { SideNav } from './SideNav'
import {
  DEFAULT_VOLUMES,
  MAX_VOLUMES,
  MIN_VOLUMES,
  appendVolume,
} from '@/lib/diskVolumes'
import { VolumesSection } from './generator/VolumesSection'
import { SystemAppsSection } from './generator/SystemAppsSection'
import { InstallAppsSection } from './generator/InstallAppsSection'
import { TweaksSection, type TweaksState } from './generator/TweaksSection'
import { SummarySection } from './generator/SummarySection'
import './Generator.css'

const MAX_IMPORT_BYTES = 2 * 1024 * 1024
const LOCKED_KEEP_APPS = new Set(
  APP_CATALOG.filter((a) => a.locked).map((a) => a.id),
)

export function Generator() {
  const { lang, t } = useApp()
  const [cfg, setCfg] = useState<UnattendConfig>(defaultConfig)
  const cfgRef = useRef(cfg)
  const [error, setError] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [importUnsupported, setImportUnsupported] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [flashId, setFlashId] = useState<string | null>(null)
  const flashTimer = useRef<number | null>(null)
  const focusTimer = useRef<number | null>(null)
  const [resetDone, setResetDone] = useState(false)
  const [resetSpinning, setResetSpinning] = useState(false)
  const [resetTick, setResetTick] = useState(0)
  const resetTimer = useRef<number | null>(null)
  const resetSpinTimer = useRef<number | null>(null)

  useEffect(() => {
    cfgRef.current = cfg
  }, [cfg])

  useEffect(() => {
    return () => {
      if (flashTimer.current != null) window.clearTimeout(flashTimer.current)
      if (focusTimer.current != null) window.clearTimeout(focusTimer.current)
      if (resetTimer.current != null) window.clearTimeout(resetTimer.current)
      if (resetSpinTimer.current != null) window.clearTimeout(resetSpinTimer.current)
    }
  }, [])

  const updateCfg = useCallback(
    (updater: (prev: UnattendConfig) => UnattendConfig) => {
      const next = updater(cfgRef.current)
      cfgRef.current = next
      setCfg(next)
    },
    [],
  )

  const clientErrors = useMemo(() => validateConfig(cfg, lang), [cfg, lang])
  const keepAppsSet = useMemo(() => new Set(cfg.keepApps), [cfg.keepApps])
  const installAppsSet = useMemo(
    () => new Set(cfg.installApps),
    [cfg.installApps],
  )

  const tweaks = useMemo<TweaksState>(
    () => ({
      darkTheme: cfg.darkTheme,
      classicContextMenu: cfg.classicContextMenu,
      taskbarSearchHidden: cfg.taskbarSearchHidden,
      taskbarAlignLeft: cfg.taskbarAlignLeft,
      taskbarHideTaskView: cfg.taskbarHideTaskView,
      taskbarHideChat: cfg.taskbarHideChat,
      taskbarHideWidgets: cfg.taskbarHideWidgets,
      taskbarShowSeconds: cfg.taskbarShowSeconds,
      taskbarEndTask: cfg.taskbarEndTask,
      disableCopilot: cfg.disableCopilot,
      disableRecall: cfg.disableRecall,
      disableStartAds: cfg.disableStartAds,
      disableWidgets: cfg.disableWidgets,
      disableConsumerFeatures: cfg.disableConsumerFeatures,
      disableOneDrive: cfg.disableOneDrive,
      disableTelemetry: cfg.disableTelemetry,
      expressPrivacy: cfg.expressPrivacy,
      showFileExtensions: cfg.showFileExtensions,
      showHiddenFiles: cfg.showHiddenFiles,
      enableLongPaths: cfg.enableLongPaths,
      highPerformance: cfg.highPerformance,
      disableBitLocker: cfg.disableBitLocker,
      disableGameDvr: cfg.disableGameDvr,
      numLockOn: cfg.numLockOn,
      disableHibernation: cfg.disableHibernation,
    }),
    [
      cfg.darkTheme,
      cfg.classicContextMenu,
      cfg.taskbarSearchHidden,
      cfg.taskbarAlignLeft,
      cfg.taskbarHideTaskView,
      cfg.taskbarHideChat,
      cfg.taskbarHideWidgets,
      cfg.taskbarShowSeconds,
      cfg.taskbarEndTask,
      cfg.disableCopilot,
      cfg.disableRecall,
      cfg.disableStartAds,
      cfg.disableWidgets,
      cfg.disableConsumerFeatures,
      cfg.disableOneDrive,
      cfg.disableTelemetry,
      cfg.expressPrivacy,
      cfg.showFileExtensions,
      cfg.showHiddenFiles,
      cfg.enableLongPaths,
      cfg.highPerformance,
      cfg.disableBitLocker,
      cfg.disableGameDvr,
      cfg.numLockOn,
      cfg.disableHibernation,
    ],
  )

  const languageOptions = useMemo(
    () => [
      { value: 'ru-RU', label: t('Русский (ru-RU)', 'Russian (ru-RU)') },
      { value: 'en-US', label: 'English (en-US)' },
    ],
    [t],
  )

  const timezoneOptions = useMemo(
    () => [
      {
        value: 'Russian Standard Time',
        label: t('Москва (UTC+3)', 'Moscow (UTC+3)'),
      },
      { value: 'UTC', label: 'UTC' },
      { value: 'Pacific Standard Time', label: 'Pacific (US)' },
    ],
    [t],
  )

  const editionOptions = useMemo(
    () =>
      cfg.edition === 'Enterprise'
        ? [
            { value: 'Pro', label: 'Windows 11 Pro' },
            { value: 'Home', label: 'Windows 11 Home' },
            { value: 'Enterprise', label: 'Windows 11 Enterprise' },
          ]
        : [
            { value: 'Pro', label: 'Windows 11 Pro' },
            { value: 'Home', label: 'Windows 11 Home' },
          ],
    [cfg.edition],
  )

  const keyboardOptions = useMemo(
    () => [
      { value: 'ru', label: t('Русская', 'Russian') },
      { value: 'en', label: t('English', 'English') },
    ],
    [t],
  )

  const secondaryKeyboardOptions = useMemo(
    () => [{ value: '', label: t('Нет', 'None') }, ...keyboardOptions],
    [t, keyboardOptions],
  )

  const patch = useCallback(
    <K extends keyof UnattendConfig>(key: K, value: UnattendConfig[K]) => {
      updateCfg((prev) => ({ ...prev, [key]: value }))
      setError(null)
    },
    [updateCfg],
  )

  const setKeyboardPrimary = useCallback(
    (value: string) => {
      const primary = value === 'en' ? 'en' : 'ru'
      updateCfg((prev) => {
        const second = prev.keyboards[1]
        const next: Array<'ru' | 'en'> = [primary]
        if (second && second !== primary) next.push(second)
        return { ...prev, keyboards: next }
      })
      setError(null)
    },
    [updateCfg],
  )

  const setKeyboardSecondary = useCallback(
    (value: string) => {
      updateCfg((prev) => {
        const primary = prev.keyboards[0] ?? 'ru'
        if (!value || value === primary) {
          return { ...prev, keyboards: [primary] }
        }
        return {
          ...prev,
          keyboards: [primary, value === 'en' ? 'en' : 'ru'],
        }
      })
      setError(null)
    },
    [updateCfg],
  )

  const toggleKeep = useCallback(
    (id: KeepAppId) => {
      if (LOCKED_KEEP_APPS.has(id)) return
      updateCfg((prev) => {
        const has = prev.keepApps.includes(id)
        return {
          ...prev,
          keepApps: has
            ? prev.keepApps.filter((x) => x !== id)
            : [...prev.keepApps, id],
        }
      })
    },
    [updateCfg],
  )

  const keepManySystemApps = useCallback(
    (ids: KeepAppId[]) => {
      updateCfg((prev) => ({
        ...prev,
        keepApps: [...new Set([...prev.keepApps, ...ids])],
      }))
    },
    [updateCfg],
  )

  const clearManySystemApps = useCallback(
    (ids: KeepAppId[]) => {
      const idSet = new Set(ids)
      updateCfg((prev) => ({
        ...prev,
        keepApps: prev.keepApps.filter(
          (id) => !idSet.has(id) || LOCKED_KEEP_APPS.has(id),
        ),
      }))
    },
    [updateCfg],
  )

  const toggleInstall = useCallback(
    (id: InstallAppId) => {
      updateCfg((prev) => {
        const has = prev.installApps.includes(id)
        return {
          ...prev,
          installApps: has
            ? prev.installApps.filter((x) => x !== id)
            : [...prev.installApps, id],
        }
      })
    },
    [updateCfg],
  )

  const installManyApps = useCallback(
    (ids: InstallAppId[]) => {
      updateCfg((prev) => ({
        ...prev,
        installApps: [...new Set([...prev.installApps, ...ids])],
      }))
    },
    [updateCfg],
  )

  const clearManyInstallApps = useCallback(
    (ids: InstallAppId[]) => {
      const idSet = new Set(ids)
      updateCfg((prev) => ({
        ...prev,
        installApps: prev.installApps.filter((id) => !idSet.has(id)),
      }))
    },
    [updateCfg],
  )

  const changeInstallDrive = useCallback(
    (drive: string) => {
      patch('installDrive', drive)
    },
    [patch],
  )

  const goToError = useCallback((targetId: string) => {
    const el = document.getElementById(targetId)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })

    if (flashTimer.current != null) window.clearTimeout(flashTimer.current)
    setFlashId(targetId)
    flashTimer.current = window.setTimeout(() => {
      setFlashId(null)
      flashTimer.current = null
    }, 2200)

    const focusable =
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLButtonElement
        ? el
        : el.querySelector<HTMLElement>(
            'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), .select__trigger, button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )
    if (focusTimer.current != null) window.clearTimeout(focusTimer.current)
    focusTimer.current = window.setTimeout(() => {
      focusable?.focus({ preventScroll: true })
      focusTimer.current = null
    }, 350)
  }, [])

  function flashClass(id: string) {
    return flashId === id ? ' field--flash' : ''
  }

  function resetAll() {
    updateCfg(() => ({
      ...defaultConfig,
      keyboards: [...defaultConfig.keyboards],
      keepApps: [...defaultConfig.keepApps],
      installApps: [...defaultConfig.installApps],
      volumes: DEFAULT_VOLUMES.map((v) => ({ ...v })),
    }))
    setError(null)
    setImportError(null)
    setImportUnsupported([])
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (resetTimer.current != null) window.clearTimeout(resetTimer.current)
    if (resetSpinTimer.current != null) window.clearTimeout(resetSpinTimer.current)
    setResetDone(false)
    setResetSpinning(true)
    setResetTick((n) => n + 1)
    resetSpinTimer.current = window.setTimeout(() => {
      setResetSpinning(false)
      setResetDone(true)
      resetSpinTimer.current = null
    }, 420)
    resetTimer.current = window.setTimeout(() => {
      setResetDone(false)
      resetTimer.current = null
    }, 2400)
  }

  const updateVolume = useCallback(
    (index: number, patchVol: Partial<DiskVolume>) => {
      updateCfg((prev) => {
        const volumes = prev.volumes.map((v, i) =>
          i === index ? { ...v, ...patchVol } : v,
        )
        if (volumes[0]) volumes[0] = { ...volumes[0], letter: 'C' }
        const last = volumes.length - 1
        if (last >= 0) volumes[last] = { ...volumes[last], sizeGb: null }
        const letters = new Set(volumes.map((v) => v.letter.toUpperCase()))
        const installDrive = letters.has(prev.installDrive.toUpperCase())
          ? prev.installDrive
          : 'C'
        return { ...prev, volumes, installDrive }
      })
      setError(null)
    },
    [updateCfg],
  )

  const addVolume = useCallback(() => {
    updateCfg((prev) => {
      if (prev.volumes.length >= MAX_VOLUMES) return prev
      return { ...prev, volumes: appendVolume(prev.volumes) }
    })
    setError(null)
  }, [updateCfg])

  const removeVolume = useCallback(
    (index: number) => {
      updateCfg((prev) => {
        if (prev.volumes.length <= MIN_VOLUMES || index === 0) return prev
        const volumes = prev.volumes.filter((_, i) => i !== index)
        volumes[0] = { ...volumes[0], letter: 'C' }
        const last = volumes.length - 1
        volumes[last] = { ...volumes[last], sizeGb: null }
        const letters = new Set(volumes.map((v) => v.letter.toUpperCase()))
        const installDrive = letters.has(prev.installDrive.toUpperCase())
          ? prev.installDrive
          : 'C'
        return { ...prev, volumes, installDrive }
      })
      setError(null)
    },
    [updateCfg],
  )

  async function onImportFile(file: File | undefined) {
    if (!file) return
    setImportError(null)
    setImportUnsupported([])
    setError(null)
    if (file.size > MAX_IMPORT_BYTES) {
      setImportError(
        t(
          'Файл слишком большой (максимум 2 МБ)',
          'File is too large (maximum 2 MB)',
        ),
      )
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    try {
      const text = decodeUnattendXml(await file.arrayBuffer())
      const result = parseUnattendXml(text, lang)
      if (!result.ok) {
        setImportError(result.error)
        setImportUnsupported(result.unsupported)
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }
      updateCfg(() => ({
        ...result.config,
        keyboards: [...result.config.keyboards],
        keepApps: [...result.config.keepApps],
        installApps: [...result.config.installApps],
        volumes: result.config.volumes.map((v) => ({ ...v })),
      }))
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch {
      setImportError(
        t('Не удалось прочитать файл', 'Could not read the file'),
      )
      setImportUnsupported([])
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const download = useCallback(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement) active.blur()
    const latest = cfgRef.current
    const errs = validateConfig(latest, lang)
    if (errs.length) {
      setError(errs.map((e) => e.message).join('; '))
      goToError(errs[0].targetId)
      return
    }
    setError(null)
    try {
      // Prefer local generation so download works fully offline (PWA).
      const xml = buildUnattendXml(latest)
      const blob = new Blob([xml], {
        type: 'application/xml;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'autounattend.xml'
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t('Не удалось скачать', 'Download failed'),
      )
    }
  }, [lang, t, goToError])

  return (
    <div className="generator">
      <header className="generator__intro">
        <h1 className="generator__title">
          {t('Генератор autounattend.xml', 'autounattend.xml generator')}
        </h1>
        <p className="generator__lead">
          {t(
            'Заполните разделы ниже, скачайте файл и положите его в корень флешки с Windows 11. Как подготовить носитель, смотрите в',
            'Fill in the sections below, download the file, and put it in the root of your Windows 11 USB. How to prepare the drive is in the',
          )}{' '}
          <Link href="/guide">{t('Инструкции', 'Guide')}</Link>.
        </p>
        <div className="generator__actions">
          <button
            type="button"
            className={[
              'btn btn--ghost generator__reset',
              resetSpinning ? 'generator__reset--spin' : '',
              resetDone ? 'generator__reset--done' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={resetAll}
            aria-live="polite"
            aria-label={
              resetDone ? t('Сброшено', 'Cleared') : t('Сбросить', 'Reset')
            }
          >
            <span className="generator__reset-icon" aria-hidden>
              <RotateCcw
                key={`spin-${resetTick}`}
                className="generator__reset-icon-spin"
                size={18}
                strokeWidth={2.25}
              />
              <Check
                className="generator__reset-icon-check"
                size={18}
                strokeWidth={2.25}
              />
            </span>
            <span className="generator__reset-label">
              <span
                className="generator__reset-label-idle"
                aria-hidden={resetDone}
              >
                {t('Сбросить', 'Reset')}
              </span>
              <span
                className="generator__reset-label-done"
                aria-hidden={!resetDone}
              >
                {t('Сброшено', 'Cleared')}
              </span>
            </span>
          </button>
          <button
            type="button"
            className="btn btn--ghost generator__reset"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={18} strokeWidth={2.25} aria-hidden />
            {t('Загрузить XML', 'Upload XML')}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xml,text/xml,application/xml"
            className="generator__file"
            aria-label={t(
              'Загрузить свой autounattend.xml',
              'Upload your autounattend.xml',
            )}
            onChange={(e) => void onImportFile(e.target.files?.[0])}
          />
        </div>
        {importError ? (
          <div className="form-error generator__import-error" role="alert">
            <p>{importError}</p>
            {importUnsupported.length > 0 ? (
              <ul className="generator__import-list">
                {importUnsupported.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </header>

      <div className="generator__body">
        <aside className="generator__aside">
          <SideNav />
        </aside>

        <div className="generator__main">
          <section id="language" className="block">
            <h2 className="block__title">
              {t('Язык и регион', 'Language & region')}
            </h2>
            <div className="field">
              <span className="field__label">
                {t('Язык Windows', 'Windows language')}
              </span>
              <FieldSelect
                aria-label={t('Язык Windows', 'Windows language')}
                value={cfg.language}
                options={languageOptions}
                onChange={(v) =>
                  patch('language', v as UnattendConfig['language'])
                }
              />
            </div>
            <div
              className={`field${flashClass('field-keyboards')}`}
              id="field-keyboards"
            >
              <span className="field__label">
                {t('Раскладка 1', 'Layout 1')}
              </span>
              <FieldSelect
                aria-label={t('Раскладка 1', 'Layout 1')}
                value={cfg.keyboards[0] ?? 'ru'}
                options={keyboardOptions}
                onChange={setKeyboardPrimary}
              />
            </div>
            <div className="field">
              <span className="field__label">
                {t('Раскладка 2', 'Layout 2')}
              </span>
              <FieldSelect
                aria-label={t('Раскладка 2', 'Layout 2')}
                value={cfg.keyboards[1] ?? ''}
                options={secondaryKeyboardOptions}
                onChange={setKeyboardSecondary}
              />
            </div>
            <div className="field">
              <span className="field__label">
                {t('Часовой пояс', 'Time zone')}
              </span>
              <FieldSelect
                aria-label={t('Часовой пояс', 'Time zone')}
                value={cfg.timezone}
                options={timezoneOptions}
                onChange={(v) => patch('timezone', v)}
              />
            </div>
          </section>

          <section id="edition" className="block">
            <h2 className="block__title">
              {t('Редакция и ключ', 'Edition & key')}
            </h2>
            <div
              id="field-edition"
              className={`field${flashClass('field-edition')}`}
            >
              <span className="field__label">{t('Редакция', 'Edition')}</span>
              <FieldSelect
                aria-label={t('Редакция', 'Edition')}
                value={cfg.edition}
                options={editionOptions}
                onChange={(v) =>
                  patch('edition', v as UnattendConfig['edition'])
                }
              />
            </div>
            <fieldset className={`field${flashClass('field-product-key')}`}>
              <legend className="field__label">
                {t('Ключ продукта', 'Product key')}
              </legend>
              <div className="choices">
                <label
                  className={`choice${cfg.productKeyMode === 'none' ? ' choice--checked' : ''}`}
                >
                  <input
                    type="radio"
                    name="keyMode"
                    checked={cfg.productKeyMode === 'none'}
                    onChange={() => patch('productKeyMode', 'none')}
                  />
                  <span
                    className="choice__mark choice__mark--radio"
                    aria-hidden
                  />
                  <span className="choice__text">
                    {t('Без ключа в файле', 'No key in the file')}
                  </span>
                </label>
                <label
                  className={`choice${cfg.productKeyMode === 'custom' ? ' choice--checked' : ''}`}
                >
                  <input
                    type="radio"
                    name="keyMode"
                    checked={cfg.productKeyMode === 'custom'}
                    onChange={() => patch('productKeyMode', 'custom')}
                  />
                  <span
                    className="choice__mark choice__mark--radio"
                    aria-hidden
                  />
                  <span className="choice__text">
                    {t('Свой ключ', 'Custom key')}
                  </span>
                </label>
              </div>
              {cfg.productKeyMode === 'custom' && (
                <DeferredTextInput
                  id="field-product-key"
                  className="field__control"
                  placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
                  value={cfg.productKeyCustom}
                  onCommit={(v) => patch('productKeyCustom', v)}
                  autoComplete="off"
                />
              )}
            </fieldset>
            {cfg.productKeyMode === 'none' && (
              <p className="field__hint">
                {t(
                  'Generic-ключ только для выбора редакции при установке. В файл не пишется ваш ключ; активация через OEM/цифровую лицензию или позже.',
                  'A generic key selects the edition during setup only. Your key is not stored; activate via OEM/digital license or later.',
                )}
              </p>
            )}
          </section>

          <section id="disk" className="block">
            <h2 className="block__title">{t('Диск', 'Disk')}</h2>
            <fieldset className="field">
              <legend className="field__label">{t('Режим', 'Mode')}</legend>
              <div className="choices">
                <label
                  className={`choice${cfg.diskMode === 'interactive' ? ' choice--checked' : ''}`}
                >
                  <input
                    type="radio"
                    name="diskMode"
                    checked={cfg.diskMode === 'interactive'}
                    onChange={() =>
                      updateCfg((prev) => ({
                        ...prev,
                        diskMode: 'interactive',
                        installDrive: 'C',
                      }))
                    }
                  />
                  <span
                    className="choice__mark choice__mark--radio"
                    aria-hidden
                  />
                  <span className="choice__text">
                    {t(
                      'Выбрать раздел вручную в Setup',
                      'Pick the partition manually in Setup',
                    )}
                  </span>
                </label>
                <label
                  className={`choice${cfg.diskMode === 'wipe0' ? ' choice--checked' : ''}`}
                >
                  <input
                    type="radio"
                    name="diskMode"
                    checked={cfg.diskMode === 'wipe0'}
                    onChange={() => patch('diskMode', 'wipe0')}
                  />
                  <span
                    className="choice__mark choice__mark--radio"
                    aria-hidden
                  />
                  <span className="choice__text">
                    {t(
                      'Стереть системный диск и разметить автоматически',
                      'Wipe the internal disk and partition automatically',
                    )}
                  </span>
                </label>
              </div>
            </fieldset>
            <p className="field__hint">
              {cfg.diskMode === 'wipe0'
                ? t(
                    'Полностью автоматическая установка: WinPE сам разметит диск, распакует образ через dism и перезагрузится. Экраны ключа, редакции и диска не показываются. Можно уйти. Если диск меньше суммы разделов, C: уменьшится автоматически.',
                    'Fully unattended install: WinPE partitions the disk, applies the image with dism, and reboots. No product key, edition, or disk screens. Walk away. If the disk is smaller than the volume sizes, C: shrinks automatically.',
                  )
                : t(
                    'Ручной режим: Setup спросит, куда ставить Windows. Для установки без участия выберите авторазметку.',
                    'Manual mode: Setup will ask where to install Windows. For hands-off install, use automatic partitioning.',
                  )}
            </p>
            {cfg.diskMode === 'wipe0' && (
              <VolumesSection
                volumes={cfg.volumes}
                flash={flashId === 'field-volumes'}
                t={t}
                onUpdateVolume={updateVolume}
                onAddVolume={addVolume}
                onRemoveVolume={removeVolume}
              />
            )}
          </section>

          <section id="account" className="block">
            <h2 className="block__title">
              {t('Компьютер и пользователь', 'Computer & user')}
            </h2>
            <label className={`field${flashClass('field-computer-name')}`}>
              <span className="field__label">
                {t('Имя компьютера', 'Computer name')}
              </span>
              <DeferredTextInput
                id="field-computer-name"
                className="field__control"
                value={cfg.computerName}
                onCommit={(v) => patch('computerName', v)}
                maxLength={15}
                placeholder="DESKTOP-PC"
                autoComplete="off"
                data-1p-ignore
                data-lpignore="true"
                suppressHydrationWarning
              />
              <span className="field__hint">
                {t(
                  'Обязательно. 1-15 символов: латиница, цифры, дефис. Не начинается и не заканчивается дефисом.',
                  'Required. 1-15 characters: letters, digits, hyphen. Cannot start or end with a hyphen.',
                )}
              </span>
            </label>
            <label className={`field${flashClass('field-user-name')}`}>
              <span className="field__label">
                {t('Локальный пользователь', 'Local user')}
              </span>
              <DeferredTextInput
                id="field-user-name"
                className="field__control"
                value={cfg.userName}
                onCommit={(v) => patch('userName', v)}
                maxLength={20}
                placeholder="User"
                autoComplete="off"
                data-1p-ignore
                data-lpignore="true"
                suppressHydrationWarning
              />
              <span className="field__hint">
                {t(
                  'Обязательно. Без этого Setup остановится на создании учётки. Лучше латиница, без спецсимволов.',
                  'Required. Without it Setup stops on the account screen. Prefer letters and digits, no special characters.',
                )}
              </span>
            </label>
            <label className="field">
              <span className="field__label">
                {t('Пароль (можно пустой)', 'Password (can be empty)')}
              </span>
              <DeferredTextInput
                className="field__control"
                type="password"
                value={cfg.password}
                onCommit={(v) => patch('password', v)}
                autoComplete="off"
                name="wintool-local-password"
                data-1p-ignore
                data-lpignore="true"
                suppressHydrationWarning
              />
            </label>
            <fieldset className="field">
              <legend className="field__label">
                {t('Права', 'Permissions')}
              </legend>
              <div className="choices">
                <label
                  className={`choice${cfg.primaryUserAdmin ? ' choice--checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={cfg.primaryUserAdmin}
                    onChange={(e) =>
                      patch('primaryUserAdmin', e.target.checked)
                    }
                  />
                  <span className="choice__mark" aria-hidden />
                  <span className="choice__text">
                    {t('Администратор', 'Administrator')}
                  </span>
                </label>
                <label
                  className={`choice${cfg.extraUserEnabled ? ' choice--checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={cfg.extraUserEnabled}
                    onChange={(e) =>
                      patch('extraUserEnabled', e.target.checked)
                    }
                  />
                  <span className="choice__mark" aria-hidden />
                  <span className="choice__text">
                    {t(
                      'Второй пользователь (дети / гость)',
                      'Second user (kids / guest)',
                    )}
                  </span>
                </label>
              </div>
            </fieldset>
            <p className="field__hint">
              {t(
                'Твики и winget на первом входе идут от этой учётки. Без прав администратора часть команд не сработает.',
                'First-logon tweaks and winget run as this user. Without admin rights some commands will fail.',
              )}
            </p>
            {cfg.extraUserEnabled ? (
              <>
                <label
                  className={`field${flashClass('field-extra-user-name')}`}
                >
                  <span className="field__label">
                    {t('Имя второго пользователя', 'Second user name')}
                  </span>
                  <DeferredTextInput
                    id="field-extra-user-name"
                    className="field__control"
                    value={cfg.extraUserName}
                    onCommit={(v) => patch('extraUserName', v)}
                    maxLength={20}
                    placeholder="Kids"
                    autoComplete="off"
                    data-1p-ignore
                    data-lpignore="true"
                    suppressHydrationWarning
                  />
                </label>
                <label className="field">
                  <span className="field__label">
                    {t('Пароль второго пользователя', 'Second user password')}
                  </span>
                  <DeferredTextInput
                    className="field__control"
                    type="password"
                    value={cfg.extraUserPassword}
                    onCommit={(v) => patch('extraUserPassword', v)}
                    autoComplete="off"
                    name="wintool-extra-password"
                    data-1p-ignore
                    data-lpignore="true"
                    suppressHydrationWarning
                  />
                </label>
                <div className="choices">
                  <label
                    className={`choice${cfg.extraUserAdmin ? ' choice--checked' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={cfg.extraUserAdmin}
                      onChange={(e) =>
                        patch('extraUserAdmin', e.target.checked)
                      }
                    />
                    <span className="choice__mark" aria-hidden />
                    <span className="choice__text">
                      {t(
                        'Второй пользователь, администратор',
                        'Second user, administrator',
                      )}
                    </span>
                  </label>
                </div>
              </>
            ) : null}
          </section>

          <SystemAppsSection
            lang={lang}
            t={t}
            keepAppsSet={keepAppsSet}
            onToggleKeep={toggleKeep}
            onKeepMany={keepManySystemApps}
            onClearMany={clearManySystemApps}
          />

          <InstallAppsSection
            lang={lang}
            t={t}
            diskMode={cfg.diskMode}
            volumes={cfg.volumes}
            installDrive={cfg.installDrive}
            installAppsCount={cfg.installApps.length}
            installAppsSet={installAppsSet}
            flashInstallDrive={flashId === 'field-install-drive'}
            onChangeInstallDrive={changeInstallDrive}
            onToggleInstall={toggleInstall}
            onInstallMany={installManyApps}
            onClearMany={clearManyInstallApps}
          />

          <TweaksSection tweaks={tweaks} t={t} onPatch={patch} />

          <SummarySection
            cfg={cfg}
            lang={lang}
            t={t}
            keepAppsSet={keepAppsSet}
            installAppsSet={installAppsSet}
            clientErrors={clientErrors}
            error={error}
            onGoToError={goToError}
            onDownload={download}
          />
        </div>
      </div>
    </div>
  )
}
