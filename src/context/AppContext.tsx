'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  LANG_COOKIE,
  langFromAcceptLanguage,
  parseLang,
  type Lang,
} from '@/lib/lang'
import { resolveTheme, type Theme } from '@/lib/theme'

interface AppState {
  lang: Lang
  theme: Theme
  setLang: (lang: Lang) => void
  toggleLang: () => void
  toggleTheme: () => void
  t: (ru: string, en: string) => string
}

const AppContext = createContext<AppState | null>(null)

function readCookieLang(): Lang | null {
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${LANG_COOKIE}=(ru|en)`),
    )
    return parseLang(match?.[1])
  } catch {
    return null
  }
}

function readStoredLang(): Lang {
  return (
    readCookieLang() ??
    langFromAcceptLanguage(
      typeof navigator !== 'undefined' ? navigator.language : null,
    )
  )
}

function readStoredTheme(): Theme {
  try {
    const fromDom = document.documentElement.dataset.theme
    if (fromDom === 'light' || fromDom === 'dark') return fromDom
    return resolveTheme(localStorage.getItem('wintool-theme'))
  } catch {
    return 'dark'
  }
}

function writeLangCookie(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ru')
  const [theme, setTheme] = useState<Theme>('dark')
  const themeRaf1 = useRef(0)
  const themeRaf2 = useRef(0)

  const cancelThemeRafs = useCallback(() => {
    if (themeRaf1.current) {
      cancelAnimationFrame(themeRaf1.current)
      themeRaf1.current = 0
    }
    if (themeRaf2.current) {
      cancelAnimationFrame(themeRaf2.current)
      themeRaf2.current = 0
    }
  }, [])

  const applyTheme = useCallback(
    (next: Theme) => {
      cancelThemeRafs()
      const root = document.documentElement
      root.classList.add('theme-switching')
      root.dataset.theme = next
      try {
        localStorage.setItem('wintool-theme', next)
      } catch {
        /* ignore */
      }
      // Drop the class after paint so hover transitions keep working.
      themeRaf1.current = requestAnimationFrame(() => {
        themeRaf1.current = 0
        themeRaf2.current = requestAnimationFrame(() => {
          themeRaf2.current = 0
          root.classList.remove('theme-switching')
        })
      })
    },
    [cancelThemeRafs],
  )

  useLayoutEffect(() => {
    setLangState(readStoredLang())
    const next = readStoredTheme()
    setTheme(next)
    applyTheme(next)
    return () => {
      cancelThemeRafs()
      document.documentElement.classList.remove('theme-switching')
    }
  }, [applyTheme, cancelThemeRafs])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<AppState>(
    () => ({
      lang,
      theme,
      setLang: (next) => {
        writeLangCookie(next)
        setLangState(next)
      },
      toggleLang: () => {
        const next: Lang = lang === 'ru' ? 'en' : 'ru'
        writeLangCookie(next)
        setLangState(next)
      },
      toggleTheme: () => {
        const next = theme === 'light' ? 'dark' : 'light'
        applyTheme(next)
        setTheme(next)
      },
      t: (ru, en) => (lang === 'ru' ? ru : en),
    }),
    [lang, theme, applyTheme],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
