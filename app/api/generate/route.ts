import { NextResponse } from 'next/server'
import {
  buildUnattendXml,
  validateConfig,
} from '@/lib/buildUnattendXml'
import { defaultConfig } from '@/lib/defaults'
import type { UnattendConfig } from '@/lib/types'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 64 * 1024

function parseLang(value: unknown): 'ru' | 'en' {
  return value === 'en' ? 'en' : 'ru'
}

function isRecord(body: unknown): body is Record<string, unknown> {
  return Boolean(body) && typeof body === 'object' && !Array.isArray(body)
}

function normalizePayload(body: Record<string, unknown>): UnattendConfig {
  return {
    ...defaultConfig,
    keyboards: [...defaultConfig.keyboards],
    keepApps: [...defaultConfig.keepApps],
    installApps: [...defaultConfig.installApps],
    volumes: defaultConfig.volumes.map((v) => ({ ...v })),
    ...(body as Partial<UnattendConfig>),
  }
}

export async function POST(req: Request) {
  const contentLength = Number(req.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
  }

  let rawText: string
  try {
    rawText = await req.text()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawText)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!isRecord(body)) {
    return NextResponse.json(
      { error: 'Invalid configuration payload' },
      { status: 400 },
    )
  }

  const lang = parseLang(body.lang)
  const cfg = normalizePayload(body)
  const errors = validateConfig(cfg, lang)
  if (errors.length) {
    return NextResponse.json(
      { error: errors.map((e) => e.message).join('; ') },
      { status: 400 },
    )
  }

  const xml = buildUnattendXml(cfg)
  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Content-Disposition': 'attachment; filename="autounattend.xml"',
      'Cache-Control': 'no-store',
    },
  })
}
