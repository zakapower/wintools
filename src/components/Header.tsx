'use client'

import { type MouseEvent, useEffect, useId, useLayoutEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Info,
  Menu,
  Moon,
  SlidersHorizontal,
  Sun,
  Wrench,
  X,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { type SwipeRoute, useSwipeNav } from '@/hooks/useSwipeNav'
import { GitHubIcon } from './GitHubIcon'
import './Header.css'

const GITHUB_URL = 'https://github.com/zakapower/wintools'
const PREFETCH_ROUTES = ['/', '/guide', '/about'] as const
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]'

function isTextInput(target: EventTarget | null): boolean {
  return target instanceof Element && target.matches(TEXT_INPUT_SELECTOR)
}

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { lang, theme, toggleLang, toggleTheme, t } = useApp()
  const [themeReady, setThemeReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  const swipeRoutes = useMemo<readonly SwipeRoute[]>(
    () => [
      { href: '/', label: t('Генератор', 'Generator') },
      { href: '/guide', label: t('Инструкция', 'Guide') },
      { href: '/about', label: t('О проекте', 'About') },
    ],
    [t],
  )

  const { indicatorRef, labelRef } = useSwipeNav(swipeRoutes)

  useEffect(() => {
    for (const href of PREFETCH_ROUTES) router.prefetch(href)
  }, [router])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    let timer: ReturnType<typeof setTimeout> | null = null

    const clearTimer = () => {
      if (timer !== null) {
        clearTimeout(timer)
        timer = null
      }
    }

    const onFocusIn = (e: FocusEvent) => {
      if (!mq.matches) return
      if (isTextInput(e.target)) {
        clearTimer()
        document.documentElement.classList.add('kb-open')
      }
    }

    const onFocusOut = () => {
      clearTimer()
      timer = setTimeout(() => {
        timer = null
        if (!isTextInput(document.activeElement)) {
          document.documentElement.classList.remove('kb-open')
        }
      }, 50)
    }

    const onMqChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        clearTimer()
        document.documentElement.classList.remove('kb-open')
      }
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    mq.addEventListener('change', onMqChange)
    return () => {
      clearTimer()
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      mq.removeEventListener('change', onMqChange)
      document.documentElement.classList.remove('kb-open')
    }
  }, [])

  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setThemeReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  function isNavActive(href: string, end = false) {
    return end
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)
  }

  function navClass(href: string, end = false) {
    return isNavActive(href, end) ? 'active' : undefined
  }

  function handleNavClick(href: string) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
      if (pathname === href) {
        e.preventDefault()
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        })
      }
    }
  }

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const mq = window.matchMedia('(min-width: 721px)')
    const onDesktop = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false)
    }
    if (mq.matches) {
      setMenuOpen(false)
      return
    }
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onDesktop)
    document.documentElement.classList.add('menu-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onDesktop)
      document.documentElement.classList.remove('menu-open')
    }
  }, [menuOpen])

  const toolControls = (
    <>
      <a
        className="ctrl"
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
      >
        <GitHubIcon className="ctrl__icon" size={18} />
      </a>
      <button
        type="button"
        className={`ctrl${lang === 'en' ? ' ctrl--lang-en' : ''}`}
        onClick={toggleLang}
        aria-label={t('Переключить на English', 'Switch to Russian')}
      >
        <span className="ctrl__stack" aria-hidden>
          <span className="ctrl__face ctrl__face--en">EN</span>
          <span className="ctrl__face ctrl__face--ru">RU</span>
        </span>
      </button>
      <button
        type="button"
        className={`ctrl${theme === 'dark' ? ' ctrl--theme-dark' : ''}${themeReady ? '' : ' ctrl--theme-boot'}`}
        onClick={toggleTheme}
        aria-label={
          theme === 'light' ? t('Тёмная тема', 'Dark theme') : t('Светлая тема', 'Light theme')
        }
      >
        <span className="ctrl__stack" aria-hidden>
          <Moon className="ctrl__face ctrl__face--moon" strokeWidth={2} />
          <Sun className="ctrl__face ctrl__face--sun" strokeWidth={2} />
        </span>
      </button>
    </>
  )

  return (
    <header className={`site-header${menuOpen ? ' site-header--menu-open' : ''}`}>
      <div className="site-header__inner">
        <div className="site-header__bar">
          <Link href="/" className="brand" aria-label="WinTools">
            <Wrench className="brand__mark" strokeWidth={2.25} aria-hidden />
            <span className="brand__name">WinTools</span>
          </Link>

          <nav className="site-nav" aria-label={t('Меню', 'Menu')}>
            <Link
              href="/"
              className={navClass('/', true)}
              aria-current={isNavActive('/', true) ? 'page' : undefined}
              onClick={handleNavClick('/')}
            >
              <SlidersHorizontal className="site-nav__icon" strokeWidth={2} aria-hidden />
              <span className="site-nav__label">{t('Генератор', 'Generator')}</span>
            </Link>
            <Link
              href="/guide"
              className={navClass('/guide')}
              aria-current={isNavActive('/guide') ? 'page' : undefined}
              onClick={handleNavClick('/guide')}
            >
              <BookOpen className="site-nav__icon" strokeWidth={2} aria-hidden />
              <span className="site-nav__label">{t('Инструкция', 'Guide')}</span>
            </Link>
            <Link
              href="/about"
              className={navClass('/about')}
              aria-current={isNavActive('/about') ? 'page' : undefined}
              onClick={handleNavClick('/about')}
            >
              <Info className="site-nav__icon" strokeWidth={2} aria-hidden />
              <span className="site-nav__label">{t('О проекте', 'About')}</span>
            </Link>
          </nav>

          <div className="site-controls">
            <button
              type="button"
              className={`ctrl site-controls__burger${menuOpen ? ' ctrl--menu-open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? t('Закрыть меню', 'Close menu') : t('Открыть меню', 'Open menu')}
            >
              <span className="ctrl__stack" aria-hidden>
                <Menu
                  className="ctrl__face ctrl__face--menu"
                  size={18}
                  strokeWidth={2}
                  aria-hidden
                />
                <X
                  className="ctrl__face ctrl__face--close"
                  size={18}
                  strokeWidth={2}
                  aria-hidden
                />
              </span>
            </button>
            <div className="site-controls__tools">{toolControls}</div>
          </div>

          {menuOpen && (
            <div className="site-menu" id={menuId} aria-label={t('Действия', 'Actions')}>
              <div className="site-menu__actions">
                <button type="button" className="site-menu__action" onClick={toggleLang}>
                  <span className="site-menu__action-badge" aria-hidden>
                    {lang === 'ru' ? 'EN' : 'RU'}
                  </span>
                  <span>{lang === 'ru' ? 'English' : 'Русский'}</span>
                </button>
                <button type="button" className="site-menu__action" onClick={toggleTheme}>
                  {theme === 'light' ? (
                    <Moon className="site-menu__action-icon" strokeWidth={2} aria-hidden />
                  ) : (
                    <Sun className="site-menu__action-icon" strokeWidth={2} aria-hidden />
                  )}
                  <span>
                    {theme === 'light'
                      ? t('Тёмная тема', 'Dark theme')
                      : t('Светлая тема', 'Light theme')}
                  </span>
                </button>
                <a
                  className="site-menu__action"
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                >
                  <GitHubIcon className="site-menu__action-icon" size={18} />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <button
          type="button"
          className="site-menu__backdrop"
          tabIndex={-1}
          aria-label={t('Закрыть меню', 'Close menu')}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div ref={indicatorRef} className="swipe-indicator" aria-hidden="true">
        <ChevronLeft
          className="swipe-indicator__icon swipe-indicator__icon--left"
          size={16}
          strokeWidth={2.25}
          aria-hidden
        />
        <span ref={labelRef} className="swipe-indicator__label" />
        <ChevronRight
          className="swipe-indicator__icon swipe-indicator__icon--right"
          size={16}
          strokeWidth={2.25}
          aria-hidden
        />
      </div>
    </header>
  )
}
