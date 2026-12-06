'use client'

import Link from 'next/link'
import { useApp } from '@/context/AppContext'

export default function NotFound() {
  const { t } = useApp()

  return (
    <section
      style={{
        maxWidth: '28rem',
        margin: '4rem auto',
        padding: '0 1rem',
        textAlign: 'center',
      }}
    >
      <p
        style={{
          margin: '0 0 0.5rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          color: 'var(--accent)',
        }}
      >
        404
      </p>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          margin: '0 0 0.75rem',
          fontSize: '1.65rem',
        }}
      >
        {t('Страница не найдена', 'Page not found')}
      </h1>
      <p style={{ color: 'var(--muted)', margin: '0 0 1.25rem' }}>
        {t(
          'Такой страницы нет. Вернитесь к генератору autounattend.xml.',
          'This page does not exist. Go back to the autounattend.xml generator.',
        )}
      </p>
      <p style={{ margin: 0 }}>
        <Link
          href="/"
          style={{
            color: 'var(--accent)',
            fontWeight: 600,
            textDecoration: 'underline',
            textUnderlineOffset: '0.18em',
          }}
        >
          {t('На главную', 'Back to home')}
        </Link>
      </p>
    </section>
  )
}
