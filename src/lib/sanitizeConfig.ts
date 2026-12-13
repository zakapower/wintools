import { ALL_KEEP_APPS, defaultConfig } from './defaults.ts'
import { INSTALL_APP_CATALOG, type InstallAppId } from './installApps.ts'
import type {
  DiskMode,
  DiskVolume,
  Edition,
  ExpressPrivacy,
  ImageLanguage,
  KeepAppId,
  UnattendConfig,
} from './types.ts'

const VALID_KEEP_APPS = new Set<string>(ALL_KEEP_APPS)
const VALID_INSTALL_APPS = new Set<string>(
  INSTALL_APP_CATALOG.map((app) => app.id),
)

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function asProductKeyMode(value: unknown): 'none' | 'custom' {
  return value === 'none' || value === 'custom'
    ? value
    : defaultConfig.productKeyMode
}

function asExpressPrivacy(value: unknown): ExpressPrivacy {
  return value === 'disable-all' || value === 'default'
    ? value
    : defaultConfig.expressPrivacy
}

function asKeyboards(value: unknown): Array<'ru' | 'en'> {
  if (!Array.isArray(value)) return [...defaultConfig.keyboards]
  const out: Array<'ru' | 'en'> = []
  for (const item of value) {
    if ((item === 'ru' || item === 'en') && !out.includes(item)) {
      out.push(item)
    }
  }
  return out
}

function asKeepApps(value: unknown): KeepAppId[] {
  if (!Array.isArray(value)) return [...defaultConfig.keepApps]
  const out: KeepAppId[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item === 'string' && VALID_KEEP_APPS.has(item) && !seen.has(item)) {
      seen.add(item)
      out.push(item as KeepAppId)
    }
  }
  return out
}

function asInstallApps(value: unknown): InstallAppId[] {
  if (!Array.isArray(value)) return [...defaultConfig.installApps]
  const out: InstallAppId[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (
      typeof item === 'string' &&
      VALID_INSTALL_APPS.has(item) &&
      !seen.has(item)
    ) {
      seen.add(item)
      out.push(item as InstallAppId)
    }
  }
  return out
}

function asVolumes(value: unknown): DiskVolume[] {
  if (!Array.isArray(value)) {
    return defaultConfig.volumes.map((v) => ({ ...v }))
  }
  return value.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { letter: '', label: '', sizeGb: null }
    }
    const rec = item as Record<string, unknown>
    const letter = typeof rec.letter === 'string' ? rec.letter : ''
    const label = typeof rec.label === 'string' ? rec.label : ''
    const sizeGb =
      typeof rec.sizeGb === 'number' && Number.isFinite(rec.sizeGb)
        ? rec.sizeGb
        : null
    return { letter, label, sizeGb }
  })
}

/**
 * Sanitizes an untrusted JSON payload into a well-typed UnattendConfig.
 * Invalid enum values are preserved only when validateConfig needs to reject them,
 * while non-primitive / wrong-type fields are coerced safely so downstream code never throws.
 */
export function sanitizeConfigPayload(
  body: Record<string, unknown>,
): UnattendConfig {
  return {
    language:
      body.language === undefined
        ? defaultConfig.language
        : typeof body.language === 'string'
          ? (body.language as ImageLanguage)
          : ('' as ImageLanguage),
    keyboards: asKeyboards(body.keyboards),
    timezone: asString(body.timezone, defaultConfig.timezone),
    edition:
      body.edition === undefined
        ? defaultConfig.edition
        : typeof body.edition === 'string'
          ? (body.edition as Edition)
          : ('' as Edition),
    productKeyMode: asProductKeyMode(body.productKeyMode),
    productKeyCustom: asString(
      body.productKeyCustom,
      defaultConfig.productKeyCustom,
    ),
    diskMode:
      body.diskMode === undefined
        ? defaultConfig.diskMode
        : typeof body.diskMode === 'string'
          ? (body.diskMode as DiskMode)
          : ('' as DiskMode),
    volumes: asVolumes(body.volumes),
    installDrive:
      body.installDrive === undefined
        ? defaultConfig.installDrive
        : typeof body.installDrive === 'string'
          ? body.installDrive
          : '',
    computerName: asString(body.computerName, defaultConfig.computerName),
    userName: asString(body.userName, defaultConfig.userName),
    password: asString(body.password, defaultConfig.password),
    autoLogon: asBoolean(body.autoLogon, defaultConfig.autoLogon),
    primaryUserAdmin: asBoolean(
      body.primaryUserAdmin,
      defaultConfig.primaryUserAdmin,
    ),
    extraUserEnabled: asBoolean(
      body.extraUserEnabled,
      defaultConfig.extraUserEnabled,
    ),
    extraUserName: asString(body.extraUserName, defaultConfig.extraUserName),
    extraUserPassword: asString(
      body.extraUserPassword,
      defaultConfig.extraUserPassword,
    ),
    extraUserAdmin: asBoolean(
      body.extraUserAdmin,
      defaultConfig.extraUserAdmin,
    ),
    keepApps: asKeepApps(body.keepApps),
    installApps: asInstallApps(body.installApps),
    disableWidgets: asBoolean(
      body.disableWidgets,
      defaultConfig.disableWidgets,
    ),
    disableConsumerFeatures: asBoolean(
      body.disableConsumerFeatures,
      defaultConfig.disableConsumerFeatures,
    ),
    expressPrivacy: asExpressPrivacy(body.expressPrivacy),
    showFileExtensions: asBoolean(
      body.showFileExtensions,
      defaultConfig.showFileExtensions,
    ),
    showHiddenFiles: asBoolean(
      body.showHiddenFiles,
      defaultConfig.showHiddenFiles,
    ),
    taskbarSearchHidden: asBoolean(
      body.taskbarSearchHidden,
      defaultConfig.taskbarSearchHidden,
    ),
    taskbarAlignLeft: asBoolean(
      body.taskbarAlignLeft,
      defaultConfig.taskbarAlignLeft,
    ),
    taskbarHideTaskView: asBoolean(
      body.taskbarHideTaskView,
      defaultConfig.taskbarHideTaskView,
    ),
    taskbarHideChat: asBoolean(
      body.taskbarHideChat,
      defaultConfig.taskbarHideChat,
    ),
    taskbarHideWidgets: asBoolean(
      body.taskbarHideWidgets,
      defaultConfig.taskbarHideWidgets,
    ),
    taskbarShowSeconds: asBoolean(
      body.taskbarShowSeconds,
      defaultConfig.taskbarShowSeconds,
    ),
    taskbarEndTask: asBoolean(
      body.taskbarEndTask,
      defaultConfig.taskbarEndTask,
    ),
    disableOneDrive: asBoolean(
      body.disableOneDrive,
      defaultConfig.disableOneDrive,
    ),
    disableHibernation: asBoolean(
      body.disableHibernation,
      defaultConfig.disableHibernation,
    ),
    disableGameDvr: asBoolean(
      body.disableGameDvr,
      defaultConfig.disableGameDvr,
    ),
    enableLongPaths: asBoolean(
      body.enableLongPaths,
      defaultConfig.enableLongPaths,
    ),
    numLockOn: asBoolean(body.numLockOn, defaultConfig.numLockOn),
    disableTelemetry: asBoolean(
      body.disableTelemetry,
      defaultConfig.disableTelemetry,
    ),
    darkTheme: asBoolean(body.darkTheme, defaultConfig.darkTheme),
    classicContextMenu: asBoolean(
      body.classicContextMenu,
      defaultConfig.classicContextMenu,
    ),
    disableCopilot: asBoolean(
      body.disableCopilot,
      defaultConfig.disableCopilot,
    ),
    disableRecall: asBoolean(body.disableRecall, defaultConfig.disableRecall),
    disableStartAds: asBoolean(
      body.disableStartAds,
      defaultConfig.disableStartAds,
    ),
    highPerformance: asBoolean(
      body.highPerformance,
      defaultConfig.highPerformance,
    ),
    disableBitLocker: asBoolean(
      body.disableBitLocker,
      defaultConfig.disableBitLocker,
    ),
  }
}
