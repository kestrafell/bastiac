// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { measure } from './measure'
import { PLAYERS } from './players'
import { smallCase } from './small-case'

test.each(Object.entries(PLAYERS))('%s', (name, skill) => {
  const { resolue, intuition, fragile, erreur } = measure(smallCase, skill, 100)
  console.log(name, ...[resolue, intuition, fragile, erreur].map((x) => `${(100 * x).toFixed(1)} %`))
  if (name === 'sans juger') expect(resolue).toBeLessThan(0.05)
  if (name === 'attentif') { expect(resolue).toBeGreaterThan(0.45); expect(resolue).toBeLessThan(0.75) }
})
