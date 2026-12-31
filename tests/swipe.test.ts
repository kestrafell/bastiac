// SPDX-License-Identifier: GPL-3.0-or-later
import { expect, test } from 'vitest'
import { readSwipe } from '../engine/ui/swipe'

test.each([
  [80, 5, 300, 'droite'], [-80, 5, 300, 'gauche'], [5, -80, 300, 'haut'], [5, 80, 300, 'bas'],
  [59, 0, 300, null], [70, 60, 300, null], [-70, -60, 300, null], [0, 0, 10, null],
  [40, 0, 140, 'droite'], [40, 0, 160, null], [39, 0, 100, null],
])('%i, %i en %i ms : %s', (dx, dy, ms, expected) => expect(readSwipe(dx, dy, ms)).toBe(expected))
