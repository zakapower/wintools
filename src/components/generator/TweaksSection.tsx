'use client'

import { memo } from 'react'
import type { ExpressPrivacy, UnattendConfig } from '@/lib/types'

export type TweaksState = Pick<
  UnattendConfig,
  | 'darkTheme'
  | 'classicContextMenu'
  | 'taskbarSearchHidden'
  | 'taskbarAlignLeft'
  | 'taskbarHideTaskView'
  | 'taskbarHideChat'
  | 'taskbarHideWidgets'
  | 'taskbarShowSeconds'
  | 'taskbarEndTask'
  | 'disableCopilot'
  | 'disableRecall'
  | 'disableStartAds'
  | 'disableWidgets'
  | 'disableConsumerFeatures'
  | 'disableOneDrive'
  | 'disableTelemetry'
  | 'expressPrivacy'
  | 'showFileExtensions'
  | 'showHiddenFiles'
  | 'enableLongPaths'
  | 'highPerformance'
  | 'disableBitLocker'
  | 'disableGameDvr'
  | 'numLockOn'
  | 'disableHibernation'
>

type Props = {
  tweaks: TweaksState
  t: (ru: string, en: string) => string
  onPatch: <K extends keyof UnattendConfig>(
    key: K,
    value: UnattendConfig[K],
  ) => void
}

function ChoiceCopy({ title, hint }: { title: string; hint?: string }) {
  if (!hint) return <span className="choice__text">{title}</span>
  return (
    <span className="choice__body">
      <span className="choice__text">{title}</span>
      <span className="choice__hint">{hint}</span>
    </span>
  )
}

export const TweaksSection = memo(function TweaksSection({
  tweaks,
  t,
  onPatch,
}: Props) {
  function renderCheckbox(
    key: Exclude<keyof TweaksState, 'expressPrivacy'>,
    title: string,
    hint: string,
  ) {
    const checked = tweaks[key]
    return (
      <label className={`choice${checked ? ' choice--checked' : ''}`}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onPatch(key, e.target.checked)}
        />
        <span className="choice__mark" aria-hidden />
        <ChoiceCopy title={title} hint={hint} />
      </label>
    )
  }

  function renderPrivacyRadio(
    value: ExpressPrivacy,
    title: string,
    hint: string,
  ) {
    const checked = tweaks.expressPrivacy === value
    return (
      <label className={`choice${checked ? ' choice--checked' : ''}`}>
        <input
          type="radio"
          name="expressPrivacy"
          checked={checked}
          onChange={() => onPatch('expressPrivacy', value)}
        />
        <span className="choice__mark choice__mark--radio" aria-hidden />
        <ChoiceCopy title={title} hint={hint} />
      </label>
    )
  }

  return (
    <section id="tweaks" className="block">
      <h2 className="block__title">{t('Твики', 'Tweaks')}</h2>

      <div className="tweak-group">
        <h3 className="tweak-group__title">
          {t('Персонализация', 'Personalization')}
        </h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'darkTheme',
            t('Тёмная тема', 'Dark theme'),
            t('Тёмные окна с первого входа', 'Dark apps from first logon'),
          )}
          {renderCheckbox(
            'classicContextMenu',
            t('Классическое меню ПКМ', 'Classic context menu'),
            t('Меню как в Windows 10', 'Right-click menu like Windows 10'),
          )}
        </div>
      </div>

      <div className="tweak-group">
        <h3 className="tweak-group__title">{t('Панель задач', 'Taskbar')}</h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'taskbarSearchHidden',
            t('Скрыть поиск на панели задач', 'Hide taskbar search'),
            t('Убирает поле поиска', 'Removes the search box'),
          )}
          {renderCheckbox(
            'taskbarAlignLeft',
            t('Панель задач слева', 'Taskbar align left'),
            t('Иконки слева, как в Windows 10', 'Icons left, like Windows 10'),
          )}
          {renderCheckbox(
            'taskbarHideTaskView',
            t('Скрыть «Просмотр задач»', 'Hide Task View'),
            t('Без кнопки рабочих столов', 'No virtual desktops button'),
          )}
          {renderCheckbox(
            'taskbarHideChat',
            t('Скрыть чат / Teams', 'Hide Chat / Teams'),
            t('Убирает иконку чата', 'Removes the chat icon'),
          )}
          {renderCheckbox(
            'taskbarHideWidgets',
            t('Скрыть виджеты на панели', 'Hide taskbar widgets'),
            t('Убирает кнопку виджетов', 'Removes the widgets button'),
          )}
          {renderCheckbox(
            'taskbarShowSeconds',
            t('Секунды на часах', 'Show seconds on clock'),
            t('Часы показывают секунды', 'Clock shows seconds'),
          )}
          {renderCheckbox(
            'taskbarEndTask',
            t('«Завершить задачу» в меню', 'End task in taskbar menu'),
            t(
              'ПКМ: завершить без диспетчера',
              'Right-click to end without Task Manager',
            ),
          )}
        </div>
      </div>

      <div className="tweak-group">
        <h3 className="tweak-group__title">{t('Windows', 'Windows')}</h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'disableCopilot',
            t('Выключить Copilot', 'Turn off Copilot'),
            t('Убирает кнопку Copilot', 'Removes the Copilot button'),
          )}
          {renderCheckbox(
            'disableRecall',
            t('Выключить Recall', 'Turn off Recall'),
            t(
              'Без снимков экрана для поиска',
              'No screen snapshots for search',
            ),
          )}
          {renderCheckbox(
            'disableStartAds',
            t('Убрать рекламу в Пуске', 'Remove Start ads'),
            t('Меньше промо в меню Пуск', 'Fewer promos in Start'),
          )}
          {renderCheckbox(
            'disableWidgets',
            t('Отключить виджеты / новости', 'Disable widgets / news'),
            t('Без ленты новостей и виджетов', 'No news feed or widgets'),
          )}
          {renderCheckbox(
            'disableConsumerFeatures',
            t('Меньше предложений приложений', 'Fewer app suggestions'),
            t('Меньше рекламы Store', 'Fewer Store ads'),
          )}
          {renderCheckbox(
            'disableOneDrive',
            t('Удалить OneDrive', 'Uninstall OneDrive'),
            t(
              'Удаляет клиент после установки',
              'Removes the client after setup',
            ),
          )}
        </div>
      </div>

      <div className="tweak-group">
        <h3 className="tweak-group__title">
          {t('Конфиденциальность', 'Privacy')}
        </h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'disableTelemetry',
            t('Ограничить телеметрию', 'Limit telemetry'),
            t('Меньше данных Microsoft', 'Less data to Microsoft'),
          )}
        </div>
        <fieldset className="field">
          <legend className="field__label">
            {t('Конфиденциальность (Express)', 'Privacy (Express)')}
          </legend>
          <div className="choices choices--tweaks">
            {renderPrivacyRadio(
              'default',
              t('По умолчанию Windows', 'Windows defaults'),
              t('Стандартные параметры Windows', 'Standard Windows settings'),
            )}
            {renderPrivacyRadio(
              'disable-all',
              t('Минимум данных Microsoft', 'Minimize Microsoft data'),
              t(
                'Отключает Express в OOBE',
                'Turns off Express privacy in OOBE',
              ),
            )}
          </div>
        </fieldset>
      </div>

      <div className="tweak-group">
        <h3 className="tweak-group__title">
          {t('Проводник', 'File Explorer')}
        </h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'showFileExtensions',
            t('Показывать расширения файлов', 'Show file extensions'),
            t('Всегда видно .exe, .pdf и др.', 'Always shows .exe, .pdf, etc.'),
          )}
          {renderCheckbox(
            'showHiddenFiles',
            t('Показывать скрытые файлы', 'Show hidden files'),
            t(
              'Показывает скрытые файлы и папки',
              'Shows hidden files and folders',
            ),
          )}
          {renderCheckbox(
            'enableLongPaths',
            t('Длинные пути (>260)', 'Long paths (>260)'),
            t('Пути длиннее 260 символов', 'Paths longer than 260 chars'),
          )}
        </div>
      </div>

      <div className="tweak-group">
        <h3 className="tweak-group__title">{t('Система', 'System')}</h3>
        <div className="choices choices--tweaks">
          {renderCheckbox(
            'highPerformance',
            t(
              'План «высокая производительность»',
              'High performance power plan',
            ),
            t('Максимум скорости, больше расход', 'Max speed, higher power use'),
          )}
          {renderCheckbox(
            'disableBitLocker',
            t('Выключить BitLocker', 'Turn off BitLocker'),
            t(
              'Без шифрования диска при установке',
              'No drive encryption during setup',
            ),
          )}
          {renderCheckbox(
            'disableGameDvr',
            t('Отключить Game DVR', 'Disable Game DVR'),
            t('Без фоновой записи игр', 'No background game recording'),
          )}
          {renderCheckbox(
            'numLockOn',
            t('NumLock при входе', 'NumLock on at logon'),
            t('NumLock на экране входа', 'NumLock on at sign-in'),
          )}
          {renderCheckbox(
            'disableHibernation',
            t('Отключить гибернацию', 'Disable hibernation'),
            t(
              'Выключает гибернацию и hiberfil.sys',
              'Turns off hibernation and hiberfil.sys',
            ),
          )}
        </div>
      </div>
    </section>
  )
})
