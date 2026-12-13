import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeConfigPayload } from './sanitizeConfig.ts'
import { buildUnattendXml, validateConfig } from './buildUnattendXml.ts'

test('sanitizeConfigPayload handles malformed non-string and non-array fields safely', () => {
  const cfg = sanitizeConfigPayload({
    computerName: 'DESKTOP-PC',
    userName: 'User',
    installDrive: 12345,
    installApps: ['chrome', 42, 'not-a-real-app', 'chrome'],
    keepApps: ['edge', null, 'unknown-app'],
    keyboards: ['en', 'invalid', 'ru', 'en'],
    volumes: [
      { letter: 99, label: { bad: true }, sizeGb: '150' },
      null,
      'invalid',
    ],
    diskMode: 'wipe0',
    darkTheme: 'yes',
  })

  assert.equal(cfg.installDrive, '')
  assert.deepEqual(cfg.installApps, ['chrome'])
  assert.deepEqual(cfg.keepApps, ['edge'])
  assert.deepEqual(cfg.keyboards, ['en', 'ru'])
  assert.equal(cfg.volumes.length, 3)
  assert.deepEqual(cfg.volumes[0], { letter: '', label: '', sizeGb: null })
  assert.deepEqual(cfg.volumes[1], { letter: '', label: '', sizeGb: null })
  assert.equal(cfg.darkTheme, false)

  const errors = validateConfig(cfg, 'en')
  assert.ok(errors.length > 0)
})

test('sanitizeConfigPayload produces valid buildable config for clean payload with extra unknown keys', () => {
  const cfg = sanitizeConfigPayload({
    computerName: 'WORKSTATION',
    userName: 'Alice',
    installDrive: 'C',
    installApps: ['chrome'],
    keyboards: ['en', 'ru'],
    unknownField: { nested: true },
  })

  assert.deepEqual(validateConfig(cfg, 'en'), [])
  const xml = buildUnattendXml(cfg)
  assert.match(xml, /<ComputerName>WORKSTATION<\/ComputerName>/)
  assert.match(xml, /<InputLocale>0409:00000409;0419:00000419<\/InputLocale>/)
})
