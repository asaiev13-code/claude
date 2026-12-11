import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

// Last known plan limits (5-hour and weekly windows)
const limits = atom({ plugin: 'limits-band', key: 'limits' } as const, [] as Limit[])

// Human-readable window names
const NAMES: Record<string, string> = {
  five_hour: '5ч',
  seven_day: 'Неделя',
}

// "4ч 36м" / "2д 2ч" until the reset
function untilReset(resetsAt: string | undefined, now: number): string {
  if (!resetsAt) return ''
  const ms = Date.parse(resetsAt) - now
  if (!Number.isFinite(ms) || ms <= 0) return 'сейчас'
  const min = Math.floor(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  if (d > 0) return `${d}д ${h}ч`
  if (h > 0) return `${h}ч ${m}м`
  return `${m}м`
}

// Small text bar: ▰▰▱▱▱▱▱▱▱▱
function bar(percent: number): string {
  const filled = Math.max(0, Math.min(10, Math.round(percent / 10)))
  return '▰'.repeat(filled) + '▱'.repeat(10 - filled)
}

function colorFor(percent: number): 'error' | 'warning' | 'success' {
  if (percent >= 90) return 'error'
  if (percent >= 70) return 'warning'
  return 'success'
}

function keep(list: readonly Limit[]): Limit[] {
  return list.map(l => ({ kind: l.kind, percentUsed: l.percentUsed, resetsAt: l.resetsAt }))
}

export const register: Register = on => {
  // Read the limits once when the session starts
  on('session.start', async ($, e, next) => {
    try {
      const u = await $.session.usage()
      if (u.rateLimits.length > 0) await update($, limits, () => keep(u.rateLimits))
    } catch {
      // limits not available yet — the next measurement fills them in
    }
    return next(e)
  })

  // The engine pushes new figures after each turn and when a window moves
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits') && e.rateLimits.length > 0) {
      await update($, limits, () => keep(e.rateLimits))
    }
    return next(e)
  })

  // The row above the prompt
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const list = await read($, limits)
    if (list.length === 0) return next(e)

    const now = await $.clock.now()
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={3}>
        {list.map(l => (
          <Text key={l.kind}>
            <Text dimColor>{NAMES[l.kind] ?? l.kind} </Text>
            <Text color={colorFor(l.percentUsed)}>{bar(l.percentUsed)} {l.percentUsed}%</Text>
            <Text dimColor>{l.resetsAt ? ` · сброс через ${untilReset(l.resetsAt, now)}` : ''}</Text>
          </Text>
        ))}
      </Box>
    )
  })
}
