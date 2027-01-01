// SPDX-License-Identifier: GPL-3.0-or-later
// Les gestes d'un joueur dans un vrai navigateur, et les règles pour savoir quoi jouer.
const assert = require('node:assert/strict')
const { availableParallelism } = require('node:os')
const { resolve } = require('node:path')
const { chromium } = require('playwright')

const root = resolve(__dirname, '../../..')

async function rules(id = 'manoir') {
  const { runnerImport } = await import('vite')
  const load = async (path) => (await runnerImport(resolve(root, path), { root, configFile: false, logLevel: 'error' })).module
  const [cases, party, { clash }] = await Promise.all([`cases/${id}/case.ts`, 'engine/rules/party.ts', 'engine/rules/clash.ts'].map(load))
  return { c: cases[id], ...party, clash }
}

/** Ouvre une page de téléphone, jusqu'à l'enquête si `shelf` est faux. `outside` recueille les requêtes hors du jeu, `errors` les erreurs. */
async function open(browser, base, { shelf = false, fresh = false, empty = false, id = 'manoir', ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, ...options })
  // Les tests n'écrivent jamais au vrai site. Ceux qui parlent des envois donnent leur propre adresse ensuite.
  await context.addInitScript(() => new MutationObserver((_, me) => {
    const meta = document.querySelector('meta[name="votes"]')
    if (meta) { meta.content = ''; me.disconnect() }
  }).observe(document, { childList: true, subtree: true }))
  const page = await context.newPage()
  const errors = []
  const outside = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', (r) => { if (!r.url().startsWith(base.split('#')[0].replace(/[^/]*$/, '')) && !/^(data|blob):/.test(r.url())) outside.push(r.url()) })
  // On écrit une fois la page chargée : avant, le navigateur peut perdre la suite de la partie au rechargement d'un fichier local.
  const prepare = async (url) => {
    await page.goto(url)
    if ((fresh && empty) || url.startsWith('about:')) return
    await page.evaluate(([trial, shelf]) => { try { if (trial) localStorage.setItem('bastiac.essai', 'fait'); if (shelf) localStorage.setItem('bastiac.etagere', shelf) } catch { /* Pas de mémoire. */ } }, [!fresh, !empty && JSON.stringify([...new Set(['manoir', 'ecluse', 'levant', ...['clarte', 'disque'].includes(id) ? [id] : []])])])
    await page.goto('about:blank')
    await page.goto(url)
  }
  await prepare(base)
  if (!shelf && !base.includes('#')) { await page.locator(`[data-key="enquete-${id}"]`).click(); await page.locator('.head').waitFor() }
  const cdp = await context.newCDPSession(page)
  const drag = async (dx, dy, target = 'article.card', steps = 6) => {
    const box = await page.locator(target).boundingBox()
    const x = box.x + box.width / 2
    const y = box.y + Math.min(box.height / 2, 120)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / steps, y: y + dy * i / steps }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const state = () => page.evaluate((x) => JSON.parse(localStorage.getItem(`bastiac.partie.${x}`)), id)
  const press = (name, exact = false) => page.getByRole('button', { name, exact }).click()
  return { context, page, errors, outside, drag, state, press, prepare }
}

const SWIPES = { droite: [120, 0], gauche: [-120, 0], haut: [0, -110], bas: [0, 110] }

/** Trouve les trois preuves, puis accuse la bonne personne. `act` fait un des quatre gestes. */
async function win(r, g, act) {
  const start = await g.state()
  const party = r.parseCode(r.c, start.code)
  const intrigue = r.intrigueOf(r.c, party)
  const { culprit, method, motive } = intrigue
  const dealt = new Map(r.deal(r.c, party).map((x) => [x.id, x]))
  const proof = r.c.contradictions.find(({ proves, cards: [a, b] }) => proves === 'qui' && dealt.has(a) && dealt.has(b) && r.clash(dealt.get(a), dealt.get(b)) === 'oui').cards
  // Une version de plus à faire tomber, dans les enquêtes où l'on se fait prendre deux fois.
  const between = r.c.twice ? [r.c.contradictions.find(({ opens, cards: [a, b] }) => opens === `dernier-${culprit}` && dealt.has(b) && r.clash(dealt.get(a), dealt.get(b)) === 'oui').cards] : []
  const pairs = [[`dit-${culprit}`, r.c.cards.some((x) => x.id === `lieu-${culprit}`) ? `lieu-${culprit}` : `temoin-${culprit}`], ...between, proof, [`ecrit-${method}`, `constat-${method}`], [`ecrit-${motive}`, `constat-${motive}`]]
  for (let turn = 0; turn < 80; turn++) {
    const s = await g.state()
    const top = s.pile[0]
    if (top === undefined) {
      // Tout est trié : la piste qui mène à une preuve encore cherchée.
      const lead = r.c.leads?.list.find((x) => !s.leads.includes(x.id) && x.cards.some((id) => pairs.some((y) => y.includes(id) && !s.found.includes([...y].sort().join('|')))))
      if (!lead) break
      await g.page.locator(`[data-key="piste-${lead.id}"]`).click()
      continue
    }
    const pair = pairs.find((x) => x.includes(top))
    const other = pair?.find((x) => x !== top)
    const isFound = pair && s.found.includes([...pair].sort().join('|'))
    if (!pair || isFound) { await act('gauche'); continue }
    if (!s.board.includes(other)) { await act('droite'); continue }
    await act('haut')
    await g.page.locator(`[data-key="carte-${other}"]`).click()
    await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
    await g.page.getByRole('heading', { name: 'Contradiction trouvée' }).waitFor()
    await g.press('Continuer')
    // Le jeu ne souffle jamais que tout est trouvé.
    assert.equal(await g.page.getByText(/preuve pour chacune|accuser dès maintenant/).count(), 0)
  }
  const s = await g.state()
  assert.equal(s.found.length, pairs.length)
  assert.equal(s.credibility, 9)
  await g.press('Accuser')
  for (const id of [culprit, method, motive]) await g.page.locator(`dialog input[value="${id}"]`).check()
  await g.press('J\'accuse')
  await g.page.getByRole('heading', { level: 1, name: 'Affaire résolue' }).waitFor()
  assert.equal(await g.page.locator('.bastiac').getAttribute('data-face'), 'sourire')
  assert.ok((await g.page.locator('main').innerText()).replace(/\u00a0/g, ' ').includes(intrigue.story))
}

/** Lance quelques scénarios à la fois, et dit lesquels ont échoué. Tous ensemble, une petite machine étouffe et les délais débordent. */
async function main(scenarios) {
  const [browser, r] = await Promise.all([chromium.launch(), rules()])
  let failed = 0
  const left = Object.entries(scenarios)
  const one = async ([name, run]) => {
    try { await run(browser, r); console.log(`✓ ${name}`) } catch (e) { failed++; console.error(`✗ ${name}\n${e.stack}`); if (process.env.SHOW) for (const x of browser.contexts()) for (const p of x.pages()) console.error((await p.locator('body').innerText()).slice(0, 900)) }
  }
  await Promise.all(Array.from({ length: Math.max(8, 4 * availableParallelism()) }, async () => { while (left.length > 0) await one(left.shift()) }))
  await browser.close()
  process.exit(failed ? 1 : 0)
}

module.exports = { main, open, rules, root, SWIPES, win }
