// SPDX-License-Identifier: GPL-3.0-or-later
const assert = require('node:assert/strict')
const { main, open, rules, win } = require('./lib/game.cjs')

const base = process.env.BASE_URL
const KEYS = { droite: 'ArrowRight', gauche: 'ArrowLeft', haut: 'ArrowUp', bas: 'ArrowDown' }

/** Rien ne dépasse de l'écran en largeur, et chaque bouton a un nom et une taille suffisante. */
async function check(page, where) {
  const bad = await page.evaluate(() => {
    const out = []
    if (document.documentElement.scrollWidth > innerWidth) out.push(`page large de ${document.documentElement.scrollWidth}`)
    for (const el of document.querySelectorAll('#app *, dialog[open] *')) {
      // L'étagère défile sur le côté : seule la couverture du milieu doit tenir dans l'écran.
      if (el.closest('.glow') || el.matches('.shelf') || el.closest('.cover:not(.now)')) continue
      const box = el.getBoundingClientRect()
      if (box.width && (box.right > innerWidth + 1 || box.left < -1)) out.push(`déborde : ${el.tagName} ${el.className} ${el.textContent.slice(0, 30)}`)
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && getComputedStyle(el).display !== 'inline') out.push(`coupé : ${el.tagName} ${el.className} ${el.textContent.slice(0, 30)}`)
      if (el.tagName === 'BUTTON') {
        if (!(el.getAttribute('aria-label') ?? el.textContent).trim()) out.push('bouton sans nom')
        if (box.height < 43.5 || box.width < 43.5) out.push(`petit bouton : ${el.textContent}`)
      }
    }
    return out
  })
  assert.deepEqual(bad, [], where)
}

main({
  async 'une partie complète au clavier'(browser, r) {
    const g = await open(browser, base, { hasTouch: false, isMobile: false, shelf: true })
    await g.page.locator('[data-key="enquete-manoir"]').press('Enter')
    await g.page.locator('.head').waitFor()
    assert.equal(await g.page.evaluate(() => document.activeElement.textContent), 'Le manoir')
    await g.page.getByRole('button', { name: 'Commencer' }).focus()
    await g.page.keyboard.press('Enter')
    // Les boutons aussi se pressent au clavier.
    const page = new Proxy(g.page, { get: (target, name) => {
      const value = target[name]
      if (name !== 'locator' && name !== 'getByRole') return typeof value === 'function' ? value.bind(target) : value
      const wrap = (l) => new Proxy(l, { get: (t, n) => {
        if (n === 'click') return () => t.press('Enter')
        if (n === 'check') return () => t.press('Space')
        const v = t[n]
        return typeof v !== 'function' ? v : ['getByRole', 'first'].includes(n) ? (...a) => wrap(v.apply(t, a)) : v.bind(t)
      } })
      return (...args) => wrap(value.apply(target, args))
    } })
    await win(r, { ...g, page, press: (name) => page.getByRole('button', { name }).click() }, (d) => g.page.keyboard.press(KEYS[d]))
    assert.deepEqual(g.errors, [])
  },

  ...Object.fromEntries(['100%', '200%'].flatMap((size) => [['galette', 11, ['qui', 'pourquoi']], ['faute', 14, ['qui', 'comment', 'pourquoi']], ['sept', 13, ['qui', 'comment', 'pourquoi']], ['danse', 14, ['qui', 'comment', 'pourquoi'], ['Conclure', 'Je conclus']]].map(([name, count, axes, [open_, submit] = ['Accuser', 'J\'accuse']]) => [`rien ne déborde, « ${name} », texte à ${size}`, async (browser) => {
    const g = await open(browser, base, { shelf: true, empty: true })
    const at = async (where) => { await g.page.evaluate((x) => { document.documentElement.style.fontSize = x }, size); await check(g.page, where) }
    await at('étagère')
    await g.page.locator('[data-key="catalogue"]').click()
    await at('catalogue')
    await g.page.locator(`[data-key="mini-${name}"]`).click()
    await g.page.locator('.head').waitFor()
    await at('présentation')
    await g.press('Commencer')
    for (let k = 0; k < count; k++) { await at(`carte ${k + 1}`); await g.page.keyboard.press(k < 6 ? 'ArrowRight' : 'ArrowLeft') }
    await g.press(open_)
    await at('accusation')
    for (const axis of axes) await g.page.locator(`dialog input[name="${axis}"]`).first().check()
    await g.press(submit)
    await g.page.getByRole('heading', { level: 1, name: 'Mauvaise piste' }).waitFor()
    await at('fin')
    assert.deepEqual(g.errors, [])
  }]))),

  async 'une flèche juste après une fenêtre fermée compte'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    const done = await g.page.evaluate(() => {
      document.querySelector('[data-key=carnet]').click()
      Array.from(document.querySelectorAll('dialog button')).at(-1).click()
      dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
      return JSON.parse(localStorage.getItem('bastiac.partie.manoir')).board.length
    })
    assert.equal(done, 1)
  },

  async 'une carte épinglée s\'archive à la souris'(browser) {
    const g = await open(browser, base, { hasTouch: false, isMobile: false })
    await g.press('Commencer')
    await g.page.keyboard.press('ArrowRight')
    const drag = async (dx) => {
      const box = await g.page.locator('button.slot').boundingBox()
      await g.page.mouse.move(box.x + 80, box.y + 20)
      await g.page.mouse.down()
      await g.page.mouse.move(box.x + 80 + dx, box.y + 20, { steps: 5 })
      await g.page.mouse.up()
    }
    await drag(-30)
    assert.equal(await g.page.locator('dialog').count(), 0)
    // Un geste avorté ne bloque pas le clavier.
    await g.page.locator('button.slot').press('Enter')
    await g.press('Fermer')
    await drag(-75)
    assert.deepEqual([(await g.state()).board.length, (await g.state()).archive.length], [0, 1])
    assert.equal(await g.page.locator('dialog').count(), 0)
  },

  async 'Échap annule, et le focus revient'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    await g.page.keyboard.press('ArrowRight')
    await g.page.keyboard.press('ArrowUp')
    await g.page.getByRole('button', { name: 'Annuler' }).waitFor()
    await g.page.keyboard.press('Escape')
    assert.equal(await g.page.getByRole('button', { name: 'Annuler' }).count(), 0)
    await g.page.getByRole('button', { name: /^Carnet/ }).press('Enter')
    await g.page.keyboard.press('Escape')
    assert.equal(await g.page.evaluate(() => document.activeElement.dataset.key), 'carnet')
  },

  ...Object.fromEntries(['100%', '200%'].flatMap((size) => ['manoir', 'ecluse', 'levant', 'clarte', 'disque'].map((id) => [`rien ne déborde, ${id}, texte à ${size}`, async (browser) => {
    const g = await open(browser, base, { shelf: true, id })
    const { page } = g
    if (id === 'manoir') {
      const first = await open(browser, base, { shelf: true, empty: true })
      await first.page.addStyleTag({ content: `html { font-size: ${size} }` })
      await check(first.page, 'étagère vide')
    }
    const zoom = () => page.addStyleTag({ content: `html { font-size: ${size} }` })
    await zoom()
    await check(page, 'étagère')
    await g.press('Catalogue')
    await check(page, 'catalogue')
    await g.press('Retirer : Le manoir')
    await check(page, 'retirer')
    await g.press('2 étoiles sur 5')
    await check(page, 'retirer, raisons')
    await g.press('Garder')
    await g.press('Idées (')
    await check(page, 'idées')
    await g.press('Écrire mon idée')
    await check(page, 'une idée')
    await g.press('← Idées')
    await g.press('Étagère')
    await g.press('À propos')
    await check(page, 'à propos')
    await page.locator('dialog').getByRole('button', { name: 'Fermer' }).click()
    await g.press('Rapporter un problème')
    await page.locator('dialog summary').click()
    await check(page, 'rapporter un problème')
    await g.press('Fermer')
    await g.press('Changer d')
    await check(page, 'changer d\'appareil')
    await g.press('Fermer')
    await page.locator(`[data-key="enquete-${id}"]`).click()
    await page.locator('.head').waitFor()
    await check(page, 'enquête')
    await g.press('Essayer les gestes')
    await check(page, 'essai, première carte')
    await page.keyboard.press('ArrowRight')
    await check(page, 'essai, seconde carte')
    await page.keyboard.press('ArrowUp')
    await page.locator('button.slot').press('Enter')
    await check(page, 'essai, fin')
    await g.press('Continuer')
    await g.press('Commencer')
    for (let i = 0; i < 40; i++) {
      const s = await g.state()
      if (s.pile.length === 0) {
        if (!s.leads || s.leads.length > 5) break
        await check(page, `pistes, ${s.leads.length} suivies`)
        await page.locator('[data-key^="piste-"]').first().click()
        continue
      }
      await check(page, `carte ${s.pile[0]}`)
      if (size === '100%') {
        const tall = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
        assert.ok(tall <= 0, `${s.pile[0]} : il faut défiler de ${tall} pixels`)
      }
      await page.keyboard.press(i < 6 ? 'ArrowRight' : 'ArrowLeft')
    }
    await page.keyboard.press('ArrowUp')
    for (const name of [/^Archives/, /^Carnet/]) {
      await g.press(name)
      await check(page, String(name))
      await g.press('Fermer')
    }
    await page.locator('button.slot').first().click()
    await check(page, 'carte épinglée')
    await g.press('Confronter à une autre carte épinglée')
    await page.locator('button.slot:not([disabled])').first().click()
    await check(page, 'face à face')
    await page.locator('dialog').getByRole('button', { name: 'Annuler' }).click()
    await g.press('Accuser')
    await check(page, 'accusation')
    for (const axis of ['qui', 'comment', 'pourquoi']) await page.locator(`input[name=${axis}]`).first().check()
    await g.press('J\'accuse')
    await page.getByRole('heading', { level: 1 }).waitFor()
    await check(page, 'verdict')
    await g.press('Partager mon résultat')
    await page.locator('.poster img').waitFor()
    await check(page, 'partager')
  }]))),

  // Les parties sont tirées au sort : on regarde donc chaque version de chaque carte, avec une seule place au tableau et les noms les plus longs dessus.
  ...Object.fromEntries(['manoir', 'ecluse', 'levant', 'clarte', 'disque'].map((id) => [`chaque carte tient dans l'écran, ${id}`, async (browser) => {
    const r = await rules(id)
    const seen = new Map()
    for (const party of r.allParties(r.c)) for (const x of r.deal(r.c, party)) seen.set(`${x.id} ${x.text} ${x.detail}`, { party, x })
    const g = await open(browser, base, { id })
    await g.press('Commencer')
    const start = await g.state()
    const tall = []
    for (const { party, x } of seen.values()) {
      const others = r.deal(r.c, party).map((y) => y.id).filter((y) => y !== x.id)
      const board = others.filter((y) => /^dit-/.test(y)).slice(0, 5)
      const state = { ...start, code: r.partyCode(r.c, party), pile: [x.id, ...others.filter((y) => !board.includes(y))], second: [], board, ...r.c.leads && { leads: r.c.leads.list.map((y) => y.id) } }
      await g.page.evaluate(([key, value]) => { localStorage.setItem(key, value); dispatchEvent(new HashChangeEvent('hashchange')) }, [`bastiac.partie.${id}`, JSON.stringify(state)])
      await g.page.locator(`[data-key="enquete-${id}"]`).click()
      await g.page.locator('.head').waitFor()
      await g.press('Reprendre ma partie')
      const over = await g.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      if (over > 0) tall.push(`${x.id} : ${over} pixels de trop`)
    }
    assert.deepEqual(tall, [])
  }])),
})
