// SPDX-License-Identifier: GPL-3.0-or-later
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { main, open, root, rules, SWIPES, win } = require('./lib/game.cjs')

const web = process.env.BASE_URL
const file = pathToFileURL(`${root}/dist/bastiac.html`).href

/** Les petites affaires sont au catalogue. */
async function openMini(g, id) {
  await g.page.locator('[data-key="catalogue"]').click()
  await g.page.locator(`[data-key="mini-${id}"]`).click()
}

/** Joue une affaire difficile : confronte ces paires, garde ce qui sert encore, range le reste soi-même. */
async function playPairs(g, pairs, keep = [], each = async () => {}) {
  const key = (x) => [...x].sort().join('|')
  for (let turn = 0; turn < 80; turn++) {
    const s = await g.state()
    const [top] = s.pile
    if (top === undefined) return
    await each()
    const useful = (id) => keep.includes(id) || pairs.some((x) => x.includes(id) && !s.found.includes(key(x)))
    const done = s.board.find((id) => !useful(id))
    if (done) {
      await g.page.locator(`[data-key="carte-${done}"]`).click()
      await g.page.locator('dialog').getByRole('button', { name: 'Archiver', exact: true }).click()
      continue
    }
    const pair = pairs.find((x) => x.includes(top) && !s.found.includes(key(x)) && x.some((id) => /^v\d$/.test(id) || s.board.includes(id)))
    if (!pair) { await g.drag(...(useful(top) ? SWIPES.droite : SWIPES.gauche)); continue }
    await g.drag(...SWIPES.haut)
    await g.page.locator(`[data-key="carte-${pair.find((id) => id !== top)}"]`).click()
    await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
    await g.page.getByRole('heading', { name: 'Contradiction trouvée' }).waitFor()
    await g.press('Continuer')
  }
}

const scenarios = (base) => ({
  async 'une partie gagnée au doigt'(browser, r) {
    const g = await open(browser, base)
    await g.press('Commencer')
    await win(r, g, (d) => g.drag(...SWIPES[d]))
    assert.equal(await g.state(), null)
    await g.press('Étagère')
    await g.page.getByText('1 solution trouvée sur 6').waitFor()
    // Les images viennent du jeu lui-même, et s'affichent.
    assert.ok(await g.page.locator('[data-key="enquete-manoir"] img').evaluate((x) => x.decode().then(() => x.naturalWidth > 0)))
    await g.page.locator('[data-key="enquete-manoir"]').click()
    await g.press('Commencer')
    assert.equal((await g.state()).credibility, 9)
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'le Levant se gagne, et une erreur d\'heure le dit'(browser) {
    const r = await rules('levant')
    // Quelqu'un d'honnête : son témoin parle d'une heure plus tard.
    const party = r.allParties(r.c)[11]
    const honest = r.c.suspects.find((x) => x.id !== r.intrigueOf(r.c, party).culprit && !party.liars.includes(x.id)).id
    const link = `${base}#partie=${r.partyCode(r.c, party)}`
    const g = await open(browser, link, { id: 'levant' })
    await g.press('Jouer la partie reçue')
    await win(r, g, (d) => g.drag(...SWIPES[d]))
    const h = await open(browser, link, { id: 'levant' })
    await h.press('Jouer la partie reçue')
    const pair = [`dit-${honest}`, `temoin-${honest}`]
    for (let i = 0; i < 30; i++) {
      const s = await h.state()
      if (pair.includes(s.pile[0]) && s.board.some((x) => pair.includes(x))) break
      await h.drag(...SWIPES[pair.includes(s.pile[0]) ? 'droite' : 'gauche'])
    }
    await h.page.locator('button.slot .mark', { hasText: /^(gare|train)$/ }).first().waitFor()
    await h.drag(...SWIPES.haut)
    await h.page.locator(`[data-key^="carte-"][data-key$="-${honest}"]`).click()
    assert.equal(await h.page.locator('dialog .mark').count(), 2)
    // Un témoignage est toujours vrai : il porte le bord plein d'un constat, pas celui d'une déclaration.
    assert.deepEqual(await h.page.locator('dialog .mini').evaluateAll((x) => x.map((y) => getComputedStyle(y).borderLeftStyle).sort()), ['dashed', 'solid'])
    await h.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
    await h.page.locator('dialog').getByText('Tu perds 3 points').waitFor()
    assert.match(await h.page.locator('dialog').innerText(), /heure|moment/)
    assert.deepEqual([g.errors, g.outside, h.errors, h.outside], [[], [], [], []])
  },

  async 'l\'écluse se joue aussi, et chaque enquête garde sa partie'(browser) {
    const r = await rules('ecluse')
    const g = await open(browser, base, { id: 'ecluse' })
    await g.press('Commencer')
    // On sort au milieu d'une partie, avec une carte à la main.
    await g.drag(...SWIPES.droite)
    const middle = await g.state()
    await g.press('Étagère')
    await g.page.locator('[data-key="enquete-ecluse"]').click()
    await g.press('Reprendre ma partie')
    assert.deepEqual(await g.state(), middle)
    await g.press('Étagère')
    await g.page.locator('[data-key="enquete-manoir"]').click()
    await g.press('Commencer')
    await g.page.evaluate(() => dispatchEvent(new HashChangeEvent('hashchange')))
    assert.equal(await g.page.getByText('Partie en cours').count(), 2)
    await g.page.locator('[data-key="enquete-ecluse"]').click()
    await g.press('Reprendre ma partie')
    const { liars } = r.parseCode(r.c, (await g.state()).code)
    await win(r, g, (d) => g.drag(...SWIPES[d]))
    const told = (await g.page.locator('main').innerText()).replace(/\u00a0/g, ' ')
    for (const x of r.c.suspects) assert.equal(told.includes(x.secret), liars.includes(x.id))
    await g.press('Étagère')
    await g.page.locator('[data-key="enquete-ecluse"]').getByText('1 solution trouvée sur 6').waitFor()
    assert.deepEqual([await g.page.getByText('Partie en cours').count(), g.errors, g.outside], [1, [], []])
    const h = await open(browser, `${base}#partie=${r.partyCode(r.c, r.allParties(r.c)[3])}`, { id: 'ecluse' })
    await h.page.getByRole('heading', { level: 1, name: 'Le bief' }).waitFor()
    await h.press('Jouer la partie reçue')
    assert.notEqual(await h.state(), null)
  },

  async 'on choisit ses pistes, et on retrouve son choix'(browser) {
    const g = await open(browser, base, { id: 'ecluse' })
    await g.press('Commencer')
    const sort = async () => { while ((await g.state()).pile.length > 0) await g.page.keyboard.press('ArrowLeft') }
    await sort()
    assert.equal(await g.page.locator('[data-key^="piste-"]').count(), 8)
    for (const [i, id] of ['chambre', 'bureau', 'rive', 'odile', 'theo', 'helene'].entries()) {
      await g.page.locator(`[data-key="piste-${id}"]`).click()
      assert.equal((await g.state()).credibility, i < 5 ? 9 : 8)
      const middle = await g.state()
      if (i === 1) {
        await g.press('Étagère')
        await g.page.locator('[data-key="enquete-ecluse"]').click()
        await g.press('Reprendre ma partie')
        assert.deepEqual(await g.state(), middle)
      }
      await sort()
    }
    assert.equal(await g.page.locator('[data-key^="piste-"]').count(), 2)
    await g.press('Accuser')
    for (const axis of ['qui', 'comment', 'pourquoi']) await g.page.locator(`input[name=${axis}]`).first().check()
    await g.press('J\'accuse')
    await g.page.getByRole('heading', { name: 'Contradictions manquées' }).waitFor()
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'une partie perdue garde son carnet'(browser, r) {
    const g = await open(browser, base)
    await g.press('Commencer')
    for (let i = 0; i < 40; i++) {
      const s = await g.state()
      if (s.over) break
      const cards = new Map(r.deal(r.c, r.parseCode(r.c, s.code)).map((x) => [x.id, x]))
      const top = s.pile[0]
      const target = s.board.find((id) => r.clash(cards.get(id), cards.get(top)) === 'non' && !s.tried.includes([id, top].sort().join('|')))
      if (!target) { await g.drag(...SWIPES.droite); continue }
      await g.drag(...SWIPES.haut)
      await g.page.locator(`[data-key="carte-${target}"]`).click()
      await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
      await g.page.getByRole('heading', { name: 'Rien ne se contredit' }).waitFor()
      await g.press('Continuer')
    }
    assert.equal((await g.state()).credibility, 0)
    await g.page.getByRole('heading', { name: 'Plus de crédibilité' }).waitFor()
    assert.equal(await g.page.locator('main .bastiac').getAttribute('data-face'), 'calme')
    assert.equal(await g.page.locator('main .mini').getAttribute('data-card'), (await g.state()).pile[0])
    await g.press(/^Carnet/)
    await g.page.getByText('Aucune contradiction trouvée').waitFor()
    await g.press('Fermer')
    assert.ok(await g.page.getByRole('button', { name: 'Accuser' }).isEnabled())
    assert.deepEqual(g.errors, [])
  },

  async 'tableau plein, puis annulation, puis échange'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    for (let i = 0; i < 6; i++) await g.drag(...SWIPES.droite)
    const full = await g.state()
    assert.equal(full.board.length, 6)
    await g.drag(...SWIPES.droite)
    await g.page.getByText('Tableau plein').first().waitFor()
    await g.press('Annuler')
    assert.deepEqual(await g.state(), full)
    await g.drag(...SWIPES.droite)
    await g.page.locator(`[data-key="carte-${full.board[2]}"]`).click()
    const after = await g.state()
    assert.deepEqual([after.archive, after.board.at(-1)], [[full.board[2]], full.pile[0]])
  },

  async 'une carte épinglée s\'archive d\'un glissement ou d\'un bouton'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    for (let i = 0; i < 3; i++) await g.drag(...SWIPES.droite)
    const { board, credibility } = await g.state()
    const slot = (id) => `[data-key="carte-${id}"]`
    // Un petit mouvement, ou un geste vers la droite, ne fait rien et n'ouvre rien.
    await g.drag(-25, 0, slot(board[0]))
    await g.drag(100, 0, slot(board[0]))
    assert.deepEqual([(await g.state()).board, await g.page.locator('dialog').count()], [board, 0])
    await g.drag(-100, 0, slot(board[1]))
    assert.deepEqual([(await g.state()).board, (await g.state()).archive], [[board[0], board[2]], [board[1]]])
    // Un toucher juste après un glissement compte aussi.
    await g.page.locator(slot(board[0])).tap()
    await g.page.locator('dialog').getByRole('button', { name: 'Archiver' }).click()
    const s = await g.state()
    assert.deepEqual([s.board, s.archive, s.credibility], [[board[2]], [board[1], board[0]], credibility])
    assert.equal(await g.page.locator('dialog[open]').count(), 0)
    // Pendant une confrontation, glisser n'archive pas.
    await g.drag(...SWIPES.haut)
    await g.drag(-100, 0, slot(board[2]))
    assert.deepEqual((await g.state()).board, [board[2]])
    assert.deepEqual(g.errors, [])
  },

  async 'recharger en pleine partie'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    await g.drag(...SWIPES.droite)
    await g.drag(...SWIPES.gauche)
    const before = await g.state()
    await g.page.reload()
    await g.page.getByText('Partie en cours').waitFor({ timeout: 3000 })
    await g.page.locator('[data-key="enquete-manoir"]').click()
    await g.press('Reprendre ma partie')
    assert.deepEqual(await g.state(), before)
    assert.equal(await g.page.locator('article.card').getAttribute('data-card'), before.pile[0])
    await g.page.evaluate(() => localStorage.setItem('bastiac.partie.manoir', '{'))
    await g.page.reload()
    await g.page.locator('[data-key="enquete-manoir"]').click()
    assert.equal(await g.page.getByRole('button', { name: 'Reprendre ma partie' }).count(), 0)
    await g.press('Commencer')
    assert.deepEqual(g.errors, [])
  },

  async 'un portrait accompagne ce que quelqu\'un dit, jamais un constat'(browser, r) {
    const g = await open(browser, base)
    await g.press('Commencer')
    for (const id of (await g.state()).pile) {
      const { kind, speaker } = r.c.cards.find((x) => x.id === id)
      assert.deepEqual([id, await g.page.locator('article.card .face img').count()], [id, kind === 'dit' && speaker ? 1 : 0])
      await g.drag(...SWIPES.gauche)
    }
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'une mémoire abîmée n\'empêche pas d\'ouvrir l\'étagère'(browser) {
    const g = await open(browser, base, { shelf: true })
    for (const bad of ['{', 'null', '{"manoir":3}', '{"manoir":["inconnu","inconnu"]}']) {
      await g.page.evaluate((x) => localStorage.setItem('bastiac.resolues', x), bad)
      await g.page.evaluate(() => dispatchEvent(new HashChangeEvent('hashchange')))
      await g.page.locator('[data-key="enquete-manoir"]').getByText('6 solutions possibles, une par partie').waitFor()
    }
    assert.deepEqual(g.errors, [])
  },

  async 'à propos : le logo, les licences, et rien ne part sans un toucher'(browser) {
    const g = await open(browser, base, { shelf: true })
    await g.press('À propos')
    const box = g.page.locator('dialog')
    for (const logo of await g.page.getByRole('img', { name: 'Kestrafell, jeux libres, open games', includeHidden: true }).all()) {
      assert.ok(await logo.evaluate((x) => x.decode().then(() => x.naturalWidth > 0)))
    }
    assert.equal(await box.getByRole('img').count(), 1)
    assert.match(await box.innerText(), /GPL 3/)
    const links = await box.locator('a').evaluateAll((all) => all.map((x) => [x.href, x.target, x.rel]))
    assert.deepEqual(links, ['https://github.com/kestrafell/bastiac', 'https://www.gnu.org/licenses/gpl-3.0.html', 'https://openfontlicense.org/', 'https://kestrafell.com/'].map((x) => [x, '_blank', 'noopener']))
    await g.press('Fermer')
    assert.equal(await g.page.evaluate(() => document.activeElement.dataset.key), 'apropos')
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'sans JavaScript, la page dit quoi faire'(browser) {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto(base)
    assert.match(await page.locator('body').innerText(), /navigateur/)
  },

  async 'plus tard, trois fois'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    const first = (await g.state()).pile
    for (let i = 0; i < 4; i++) await g.drag(...SWIPES.bas)
    const s = await g.state()
    assert.deepEqual([s.later, s.pile, s.second.slice(-3)], [0, first.slice(3), first.slice(0, 3)])
    assert.ok(await g.page.getByRole('button', { name: /^Plus tard/ }).isDisabled())
  },

  async 'la première partie commence par un essai, une seule fois'(browser) {
    const g = await open(browser, base, { fresh: true })
    await g.press('Commencer')
    await g.drag(...SWIPES.gauche)
    await g.page.getByText('Vers la droite').first().waitFor()
    assert.equal(await g.state(), null)
    await g.drag(...SWIPES.droite)
    await g.drag(...SWIPES.haut)
    await g.page.locator('button.slot').click()
    await g.press('Continuer')
    assert.equal((await g.state()).pile.length, 14)
    await g.press('Accuser')
    await g.page.getByText('Trie encore 14 cartes').first().waitFor()
    await g.press('Continuer')
    await g.page.evaluate(() => dispatchEvent(new HashChangeEvent('hashchange')))
    await g.page.locator('[data-key="enquete-manoir"]').click()
    await g.press('Commencer une nouvelle partie')
    assert.equal((await g.state()).pile.length, 14)
    const h = await open(browser, base, { fresh: true })
    await h.press('Commencer')
    await h.press('Passer l\'essai')
    assert.equal((await h.state()).pile.length, 14)
    assert.deepEqual([g.errors, h.errors], [[], []])
  },

  async 'un geste hésitant ne joue rien'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    const before = await g.state()
    await g.drag(25, 0)
    await g.drag(90, 80)
    assert.deepEqual(await g.state(), before)
    assert.equal(await g.page.locator('article.card').evaluate((x) => x.style.transform), '')
  },

  async 'Clarté accuse, change d\'avis, et l\'affaire se gagne'(browser) {
    const r = await rules('clarte')
    const party = r.allParties(r.c)[7]
    const named = r.c.suspects[party.draw % 5].name
    const g = await open(browser, base, { id: 'clarte', shelf: true, empty: true })
    await g.press('Choisir une enquête')
    await g.press('Ajouter : Indice de confiance')
    await g.prepare(`${base}#partie=${r.partyCode(r.c, party)}`)
    await g.press('Jouer la partie reçue')
    assert.equal((await g.page.locator('.play .oracle').innerText()).replace(/\u00a0/g, ' '), `Clarté accuse : ${named}, 94 %`)
    await g.page.locator('[data-key=carnet]').click()
    assert.equal(await g.page.locator('dialog .cast', { hasText: 'Elle croit sa déclaration.' }).locator('.who').count(), 5)
    await g.press('Fermer')
    // Un pourcentage ne se confronte pas : l'essayer ne coûte rien.
    await g.drag(...SWIPES.droite)
    const other = (await g.state()).pile[0]
    await g.drag(...SWIPES.haut)
    await g.page.locator('[data-key="carte-clarte"]').click()
    await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
    await g.page.getByText('Cela ne coûte rien.').waitFor()
    await g.press('Continuer')
    assert.deepEqual([(await g.state()).credibility, (await g.state()).pile[0]], [9, other])
    await win(r, g, (d) => g.drag(...SWIPES[d]))
    await g.page.getByText(`Clarté avait d'abord accusé ${named}`).waitFor()
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'l\'étagère se feuillette, et revient à la dernière enquête ouverte'(browser) {
    const g = await open(browser, base, { shelf: true })
    const now = (id) => g.page.locator(`.cover.now[data-key="enquete-${id}"]`).waitFor()
    await now('manoir')
    const paper = () => g.page.evaluate(() => document.documentElement.style.getPropertyValue('--paper'))
    const before = await paper()
    await g.press('Enquête suivante')
    await now('ecluse')
    assert.notEqual(await paper(), before)
    // « now » change à mi-chemin : on glisse une fois l'étagère arrêtée, sinon le geste part de trop loin.
    await g.page.evaluate(() => new Promise((ok) => {
      const rail = document.querySelector('.cover.now').parentElement
      let last = -1
      let same = 0
      const look = () => { same = rail.scrollLeft === last ? same + 1 : 0; last = rail.scrollLeft; if (same >= 6) ok(); else requestAnimationFrame(look) }
      look()
    }))
    await g.drag(-190, 0, '.cover.now', 12)
    await now('levant')
    await g.press('Enquête suivante')
    await now('manoir')
    await g.press('Enquête précédente')
    await now('levant')
    await g.page.locator('.cover.now').click()
    await g.page.getByRole('heading', { level: 1, name: 'L\'heure de trop' }).waitFor()
    await g.press('Étagère')
    await now('levant')
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'la mini-affaire se joue dès le premier lancement, sans essai'(browser) {
    const g = await open(browser, base, { id: 'galette', shelf: true, empty: true, fresh: true })
    await g.press('Une petite affaire, en')
    await g.press('Commencer')
    const pairs = [['temoin-marius', 'dit-marius'], ['poubelles', 'dit-odette'], ['feve', 'dit-feve'], ['chaufferie', 'aveu-odette'], ['chaufferie', 'cahier']]
    for (let turn = 0; turn < 40; turn++) {
      const s = await g.state()
      const [top] = s.pile
      if (top === undefined) break
      assert.equal(await g.page.locator('.play > .rule').count(), ['dit-marius', 'temoin-marius', 'aveu-marius', 'dit-agathe', 'dit-odette'].includes(top) ? 1 : 0)
      const pair = pairs.find(([a, b]) => a === top && s.board.includes(b))
      if (!pair) { await g.drag(...(pairs.some((x) => x[1] === top) ? SWIPES.droite : SWIPES.gauche)); continue }
      await g.drag(...SWIPES.haut)
      await g.page.locator(`[data-key="carte-${pair[1]}"]`).click()
      await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
      await g.page.getByRole('heading', { name: 'Contradiction trouvée' }).waitFor()
      await g.press('Continuer')
    }
    assert.equal((await g.state()).credibility, 9)
    await g.press('Accuser')
    assert.equal(await g.page.locator('dialog fieldset').count(), 2)
    assert.equal(await g.page.getByText('Tu as une preuve dans ton carnet.').count(), 2)
    for (const id of ['odette', 'don']) await g.page.locator(`dialog input[value="${id}"]`).check()
    await g.press('J\'accuse')
    await g.page.getByRole('heading', { level: 1, name: 'Affaire résolue' }).waitFor()
    // Les gestes sont appris, et l'étagère reste à remplir.
    await g.press('Jouer une grande enquête')
    await g.press('Ajouter : Le bief')
    await g.press('Étagère')
    assert.deepEqual(await g.page.locator('.cover').evaluateAll((x) => x.map((y) => y.dataset.key)), ['enquete-ecluse'])
    // Résolue, elle laisse sa place à la suivante.
    assert.deepEqual(await g.page.locator('.taster').evaluateAll((x) => x.map((y) => y.dataset.key)), ['mini-faute'])
    await g.page.locator('[data-key="enquete-ecluse"]').click()
    await g.press('Commencer')
    await g.page.locator('article.card[data-card]').waitFor()
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'la deuxième mini-affaire pose trois questions, et ne donne pas de conseil'(browser) {
    const g = await open(browser, base, { id: 'faute', shelf: true, empty: true })
    await openMini(g, 'faute')
    await g.page.getByText('Bord en pointillé').first().waitFor()
    await g.press('Commencer')
    await playPairs(g, [['cle', 'dit-armand'], ['cafe', 'dit-octave'], ['cantine', 'dit-suzanne'], ['buvard', 'dit-raoul'], ['buvard', 'aveu-armand'], ['fiches', 'bordereau'], ['fiches', 'aveu-suzanne'], ['cahier', 'aveu-suzanne']])
    assert.equal((await g.state()).credibility, 9)
    await g.press('Accuser')
    assert.deepEqual(await g.page.locator('dialog legend').allInnerTexts().then((x) => x.map((y) => y.replace(/\u00a0/g, ' '))), ['Qui a ouvert l\'enveloppe ?', 'Qui a écrit le billet ?', 'Pourquoi ouvrir l\'enveloppe ?'])
    // Dans une affaire difficile, rien ne dit si les preuves y sont.
    assert.equal(await g.page.getByText(/^Tu as une preuve|^Pas encore de preuve/).count(), 0)
    for (const [axis, id] of [['qui', 'suzanne'], ['comment', 'armand'], ['pourquoi', 'papier']]) await g.page.locator(`dialog input[name="${axis}"][value="${id}"]`).check()
    await g.press('J\'accuse')
    await g.page.getByRole('heading', { level: 1, name: 'Affaire résolue' }).waitFor()
    await g.press('Jouer « La part du pauvre »')
    await g.page.getByRole('heading', { level: 1, name: 'La part du pauvre' }).waitFor()
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'le poème reste sous les yeux, et un vers se touche'(browser) {
    const g = await open(browser, base, { id: 'sept', shelf: true, empty: true })
    await openMini(g, 'sept')
    await g.press('Commencer')
    await playPairs(g, [['dit-leonce', 'v4'], ['critique', 'v5'], ['temoin-jeanne', 'dit-mathilde'], ['cave', 'dit-anselme'], ['epreuve', 'aveu-leonce'], ['registre', 'aveu-anselme'], ['page', 'dit-jeanne']], ['aveu-mathilde'], async () => assert.equal(await g.page.locator('.poem p').count(), 7))
    // La partie survit à un rechargement.
    await g.page.reload()
    // Une partie en cours revient sur l'accueil.
    await g.press('Une petite affaire avec un poème')
    await g.press('Reprendre ma partie')
    // Une carte du tableau, puis un vers.
    await g.page.locator('[data-key="carte-aveu-mathilde"]').click()
    await g.press('Confronter à un vers')
    await g.page.locator('[data-key="carte-v4"]').click()
    await g.page.locator('dialog').getByRole('button', { name: 'Confronter', exact: true }).click()
    await g.press('Continuer')
    assert.equal((await g.state()).credibility, 9)
    await g.press('Accuser')
    for (const [axis, id] of [['qui', 'mathilde'], ['comment', 'absent'], ['pourquoi', 'lire']]) await g.page.locator(`dialog input[name="${axis}"][value="${id}"]`).check()
    await g.press('J\'accuse')
    await g.page.getByRole('heading', { level: 1, name: 'Affaire résolue' }).waitFor()
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'une affaire où personne ne ment se conclut, sans accuser'(browser) {
    const g = await open(browser, base, { id: 'danse', shelf: true, empty: true })
    await openMini(g, 'danse')
    await g.press('Commencer')
    await playPairs(g, [['banderole', 'dit-yvette'], ['viseur', 'dit-edmond'], ['carte-dino', 'dit-rosa'], ['aveu-edmond', 'aveu-rosa'], ['banderole', 'aveu-edmond'], ['cahier', 'aveu-yvette'], ['talon', 'aveu-yvette'], ['talon', 'dit-colette'], ['aveu-colette', 'idee-edmond']])
    assert.equal((await g.state()).credibility, 9)
    await g.press('Carnet')
    assert.equal(await g.page.getByText('Une preuve pour').count(), 0)
    await g.press('Fermer')
    await g.press('Conclure')
    for (const [axis, id] of [['qui', 'colette'], ['comment', 'envers'], ['pourquoi', 'autre']]) await g.page.locator(`dialog input[name="${axis}"][value="${id}"]`).check()
    assert.doesNotMatch(await g.page.locator('dialog').innerText(), /accus/i)
    await g.press('Je conclus')
    await g.page.getByRole('heading', { level: 1, name: 'Affaire résolue' }).waitFor()
    assert.doesNotMatch(await g.page.locator('body').innerText(), /accus|coupable|menti,/i)
    // La fin dit quelle paire prouve quoi. Le carnet, lui, ne le dit pas.
    assert.equal(await g.page.getByText('Une preuve pour').count(), 4)
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'un problème se rapporte par courriel, et rien ne part tout seul'(browser) {
    const g = await open(browser, base, { id: 'faute', shelf: true, empty: true })
    const box = g.page.locator('dialog')
    const mail = async () => decodeURIComponent(await box.locator('[data-key="courriel"]').getAttribute('href')).replace(/\r/g, '')
    await g.press('Rapporter un problème')
    assert.match(await mail(), /^mailto:contact@kestrafell\.com\?subject=Bastiac, problème/)
    assert.doesNotMatch(await mail(), /Affaire :/)
    await g.press('Fermer')
    assert.equal(await g.page.evaluate(() => document.activeElement.dataset.key), 'probleme')
    await openMini(g, 'faute')
    await g.press('Commencer')
    await g.press('Carnet')
    await g.press('Rapporter un problème')
    await box.getByLabel('Un indice faux ou injuste').check()
    await box.locator('textarea').fill('Je ne comprends pas & c\'est dommage.')
    const text = await mail()
    assert.match(text, /Un indice faux ou injuste\nAffaire : La faute, édition 1\nÉcran : Pendant la partie\nCarte : Déclaration, Armand Delmas\n/)
    assert.match(text, /Je ne comprends pas & c'est dommage\.$/)
    // Le code de la partie contient la solution : il ne part jamais.
    assert.ok(!text.includes((await g.state()).code))
    await box.getByText('Voir le message').click()
    assert.equal((await box.locator('.message').innerText()).trim(), text.split('&body=')[1].trim())
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'sur le site du studio, une partie se compte, et rien d\'autre ne part'(browser) {
    const home = 'https://kestrafell.github.io/bastiac/'
    for (const quiet of [false, true]) {
      const g = await open(browser, 'about:blank#', { id: 'danse', serviceWorkers: 'block' })
      const calls = []
      const others = []
      await g.context.route('**/*', (route) => {
        const q = route.request()
        if (q.url().startsWith(home)) return route.fulfill({ path: `${root}/dist/${new URL(q.url()).pathname.slice('/bastiac/'.length) || 'index.html'}` })
        if (q.url() !== 'https://kestrafell.com/parties/plus.php') { others.push(q.url()); return route.abort() }
        calls.push(q.postData())
        return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': 'https://kestrafell.github.io' } })
      })
      if (quiet) await g.page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
      await g.prepare(home)
      await g.press('À propos')
      assert.equal(await g.page.getByText('Kestrafell compte les parties').count(), quiet ? 0 : 1)
      await g.press('Fermer')
      await openMini(g, 'danse')
      await g.press('Commencer')
      await playPairs(g, [['banderole', 'dit-yvette']])
      // Reprendre une partie n'en commence pas une autre.
      await g.page.reload()
      await openMini(g, 'danse')
      await g.press('Reprendre ma partie')
      // Les bonnes réponses, sans les preuves : à moitié réussie.
      await g.press('Conclure')
      for (const [axis, id] of [['qui', 'colette'], ['comment', 'envers'], ['pourquoi', 'autre']]) await g.page.locator(`dialog input[name="${axis}"][value="${id}"]`).check()
      await g.press('Je conclus')
      await g.page.getByRole('heading', { name: 'Ce qui s\'est passé' }).waitFor()
      assert.deepEqual([calls, others], [quiet ? [] : ['j=bastiac&q=debut&m=8', 'j=bastiac&q=moitie&m=8'], []])
      await g.context.close()
    }
  },

  async 'un problème part droit vers le site quand il est ouvert'(browser) {
    const g = await open(browser, 'about:blank#', {})
    const calls = []
    let status = 0
    await g.context.route('https://votes.test/**', (route) => {
      const q = route.request()
      if (q.method() !== 'POST') return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: {} })
      calls.push([q.url(), Object.fromEntries(new URLSearchParams(q.postData()))])
      return status ? route.fulfill({ status, headers: { 'Access-Control-Allow-Origin': '*' }, json: {} }) : route.abort()
    })
    await g.page.addInitScript(() => new MutationObserver((_, me) => {
      const meta = document.querySelector('meta[name="votes"]')
      if (meta) { meta.content = 'https://votes.test/'; me.disconnect() }
    }).observe(document, { childList: true, subtree: true }))
    await g.prepare(base)
    await g.press('Rapporter un problème')
    const box = g.page.locator('dialog')
    await box.getByLabel('Autre chose').check()
    await g.press('Envoyer')
    await g.page.getByText('Dis-nous en quelques mots').waitFor()
    assert.equal(calls.length, 0)
    await box.locator('textarea').fill('Le bouton est caché.')
    await g.press('Envoyer')
    await g.page.getByText('n\'est pas parti').waitFor()
    status = 429
    await g.press('Envoyer')
    await g.page.getByText('Cinq messages sont déjà partis').waitFor()
    assert.equal(await box.locator('textarea').inputValue(), 'Le bouton est caché.')
    status = 200
    await g.press('Envoyer')
    await g.page.getByRole('heading', { name: 'Message envoyé' }).waitFor()
    // Le même message garde son numéro d'un essai à l'autre.
    assert.deepEqual([calls.length, new Set(calls.map((x) => x[1].t)).size, calls[2][0]], [3, 1, 'https://votes.test/problemes.php'])
    const { t, taille, navigateur, ...rest } = calls[2][1]
    assert.match(t, /^[0-9a-f]{32}$/)
    assert.deepEqual(rest, { genre: 'autre', affaire: '', edition: '', ecran: 'L\'étagère', carte: '', texte: 'Le bouton est caché.' })
    await g.press('Fermer')
  },

  async 'le son est coupé au départ, et se met d\'un bouton'(browser) {
    const g = await open(browser, 'about:blank#', { id: 'danse' })
    await g.page.addInitScript(() => {
      window.heard = 0
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...x) { window.heard++; return start.apply(this, x) }
    })
    await g.prepare(base)
    const heard = () => g.page.evaluate(() => window.heard)
    await openMini(g, 'danse')
    await g.press('Commencer')
    await g.drag(...SWIPES.droite)
    assert.equal(await heard(), 0)
    await g.press('Carnet')
    await g.press('Mettre le son')
    assert.equal(await heard(), 1)
    assert.equal(await g.page.getByRole('button', { name: 'Couper le son' }).count(), 1)
    await g.press('Fermer')
    await g.drag(...SWIPES.gauche)
    assert.equal(await heard(), 2)
    await g.press('Carnet')
    await g.press('Couper le son')
    await g.press('Fermer')
    await g.drag(...SWIPES.gauche)
    assert.deepEqual([await heard(), g.errors, g.outside], [2, [], []])
  },

  async 'le son sort vraiment, même quand la mémoire du navigateur est refusée'(browser) {
    const g = await open(browser, 'about:blank#', { id: 'danse' })
    await g.page.addInitScript(() => {
      window.peak = 0
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('refusé', 'SecurityError') } })
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (to, ...x) {
        if (to instanceof AudioDestinationNode) {
          const ear = this.context.createAnalyser()
          const heard = new Float32Array(ear.fftSize)
          connect.call(this, ear)
          const listen = () => { ear.getFloatTimeDomainData(heard); window.peak = Math.max(window.peak, ...heard); setTimeout(listen, 10) }
          listen()
        }
        return connect.call(this, to, ...x)
      }
    })
    await g.page.goto(base)
    await openMini(g, 'danse')
    await g.press('Mettre le son')
    await g.page.getByRole('button', { name: 'Couper le son' }).waitFor()
    await g.page.waitForFunction(() => window.peak > .1)
    assert.deepEqual(g.errors, [])
  },

  async 'une seule petite affaire sur l\'accueil, et plus aucune quand on connaît le jeu'(browser) {
    const g = await open(browser, base, { id: 'galette', shelf: true, empty: true })
    const seen = () => g.page.locator('.taster').evaluateAll((all) => all.map((x) => x.dataset.key))
    assert.deepEqual(await seen(), ['mini-galette'])
    const solve = async (value) => { await g.page.evaluate((x) => { localStorage.setItem('bastiac.resolues', JSON.stringify(x)); dispatchEvent(new HashChangeEvent('hashchange')) }, value); await g.page.getByRole('heading', { level: 1 }).waitFor() }
    await solve({ galette: ['paul'] })
    assert.deepEqual(await seen(), ['mini-faute'])
    await solve({ manoir: ['ordonnances'] })
    assert.deepEqual(await seen(), [])
    await g.page.locator('[data-key="catalogue"]').click()
    assert.deepEqual(await seen(), ['mini-galette', 'mini-faute', 'mini-sept', 'mini-danse'])
  },

  async 'au premier lancement, l\'étagère est vide et mène au catalogue'(browser) {
    const g = await open(browser, base, { shelf: true, empty: true })
    await g.page.getByText('Ton étagère est vide').waitFor()
    assert.equal(await g.page.locator('.cover').count(), 0)
    await g.press('Changer d')
    assert.equal(await g.page.getByRole('button', { name: 'Partager mon étagère' }).count(), 0)
    await g.press('Fermer')
    await g.press('Choisir une enquête')
    await g.press('Ajouter : Le bief')
    await g.press('Étagère')
    assert.deepEqual(await g.page.locator('.cover').evaluateAll((x) => x.map((y) => y.dataset.key)), ['enquete-ecluse'])
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'une enquête arrivée depuis la dernière visite se voit'(browser) {
    const g = await open(browser, base, { shelf: true })
    const button = g.page.locator('[data-key="catalogue"]')
    // Premier lancement : rien n'est nouveau.
    assert.equal(await button.innerText(), 'Catalogue (9 affaires)')
    await g.page.evaluate(() => { localStorage['bastiac.vues'] = '["manoir","ecluse","clarte","disque","galette","faute","sept","danse"]'; dispatchEvent(new HashChangeEvent('hashchange')) })
    assert.equal(await button.innerText(), 'Catalogue (9 affaires, 1 nouvelle)')
    await button.click()
    assert.equal(await g.page.locator('.book .new').count(), 1)
    assert.match(await g.page.locator('.book').first().innerText(), /^Nouveau\s+L.heure de trop/)
    await g.press('Étagère')
    assert.equal(await button.innerText(), 'Catalogue (9 affaires)')
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'catalogue : chercher, retirer, remettre'(browser) {
    const g = await open(browser, base)
    await g.press('Commencer')
    await g.press('Étagère')
    await g.press('Catalogue')
    assert.equal(await g.page.getByText('Essaie cette enquête et note-la').count(), 5)
    // Les votes sont fermés dans cette version : rien à classer.
    assert.equal(await g.page.getByLabel('Les mieux notées').count(), 0)
    await g.press('Retirer : Le manoir')
    // Sans note, on en demande une. Ici on renonce, puis on note.
    await g.press('Garder sur l\'étagère')
    await g.press('Retirer : Le manoir')
    const valid = g.page.getByRole('button', { name: 'Valider ma note et retirer' })
    assert.equal(await valid.isDisabled(), true)
    await g.press('4 étoiles sur 5')
    await valid.click()
    await g.page.getByText('Ta note : 4 étoiles').waitFor()
    // Une enquête déjà notée montre sa note, qu'on garde ou qu'on change. Une autre peut partir sans note.
    await g.press('Ajouter : Le manoir')
    await g.press('Retirer : Le manoir')
    assert.equal(await g.page.locator('dialog .stars [aria-pressed="true"]').getAttribute('aria-label'), '4 étoiles sur 5')
    assert.equal(await g.page.getByRole('button', { name: 'Retirer sans' }).count(), 0)
    await g.press('Garder ma note et retirer')
    await g.press('Ajouter : Le manoir')
    await g.press('Retirer : Le manoir')
    await g.press('3 étoiles sur 5')
    await g.press('Valider ma note et retirer')
    await g.page.getByText('Ta note : 3 étoiles').waitFor()
    await g.press('Retirer : L\'heure de trop')
    await g.press('Retirer sans noter')
    await g.press('Ajouter : L\'heure de trop')
    await g.page.getByRole('searchbox').fill('PENICHE orage')
    assert.equal(await g.page.locator('.book').count(), 0)
    await g.page.getByRole('searchbox').fill('canal')
    assert.equal(await g.page.locator('.book').count(), 1)
    await g.press('Étagère')
    assert.deepEqual(await g.page.locator('.cover').evaluateAll((x) => x.map((y) => y.dataset.key)), ['enquete-ecluse', 'enquete-levant'])
    // La partie est gardée, et la reprendre passe par le catalogue.
    await g.press('Catalogue')
    await g.page.getByRole('searchbox').fill('')
    await g.page.locator('[data-key="catalogue-manoir"]').click()
    await g.page.getByRole('button', { name: 'Reprendre ma partie' }).waitFor()
    await g.press('Commencer une nouvelle partie')
    await g.press('Étagère')
    assert.equal(await g.page.locator('.cover').count(), 3)
    assert.deepEqual([g.errors, g.outside], [[], []])
  },

  async 'une idée se lit, se complète, se note et se transmet'(browser) {
    const g = await open(browser, base, { shelf: true })
    const mine = () => g.page.evaluate(() => JSON.parse(localStorage.getItem('bastiac.idees') ?? '[]'))
    await g.press('prochaine')
    // Une idée se lit en entier et se note sans quitter la liste.
    const one = g.page.locator('[data-key="vote-annuaire-de-l-an-passe"]')
    assert.match(await one.innerText(), /annuaire des marées[^]*à inventer|à inventer[^]*annuaire des marées/)
    await one.getByRole('button', { name: '5 étoiles sur 5' }).click()
    await g.press('Affaires (9)')
    await g.press('Idées (2)')
    assert.equal(await one.locator('[aria-pressed="true"]').getAttribute('aria-label'), '5 étoiles sur 5')
    await g.press('Écrire mon idée')
    await g.page.getByLabel('Titre', { exact: true }).fill('Le phare <b>')
    assert.equal((await mine())[0].title, 'Le phare <b>')
    await g.press('4 étoiles sur 5')
    assert.equal(await g.page.locator('[aria-pressed="true"]').getAttribute('aria-label'), '4 étoiles sur 5')
    await g.press('← Idées')
    await g.page.getByLabel('Colle ici').fill('rien')
    await g.press('Ajouter cette idée')
    await g.page.getByText('Je ne reconnais pas').waitFor()
    await g.page.getByLabel('Colle ici').fill('Tiens !\nTitre : Reçue\nLe mensonge : une clé')
    await g.press('Ajouter cette idée')
    assert.equal(await g.page.getByLabel('Titre', { exact: true }).inputValue(), 'Reçue')
    await g.press('Supprimer cette idée')
    await g.press('Supprimer', true)
    await g.page.getByText('Le phare <b>').waitFor()
    assert.deepEqual([(await mine()).length, g.errors, g.outside], [1, [], []])
  },

  async 'étoiles : rien ne part sans le bouton, et une note se change'(browser) {
    // Le service est fermé dans cette version : pas de bouton.
    const closed = await open(browser, base)
    await closed.press('5 étoiles sur 5')
    assert.equal(await closed.page.getByRole('button', { name: /Envoyer/ }).count(), 0)

    const g = await open(browser, 'about:blank#', {})
    const calls = []
    let asked = 0
    let up = true
    await g.context.route('https://votes.test/idees.php', (route) => {
      asked++
      return up ? route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: [{ id: 'phare', title: 'Le phare <b>', place: 'a', victim: 'b', suspects: 'c', lie: 'd', author: 'Zoé' }, { id: '../x' }, null] }) : route.abort()
    })
    await g.context.route('https://votes.test/', (route) => {
      const q = route.request()
      calls.push([q.method(), q.postData()])
      if (!up) return route.abort()
      const n = Number(new URLSearchParams(q.postData() ?? '').get('n'))
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { 'enquete:manoir': [1, 0, 0, 0, 0].map((x, i) => x + (i + 1 === n ? 1 : 0)), 'enquete:levant': ['<b>'], avis: { 'enquete:manoir': { histoire: 7, difficile: 2, '<b>': 4 } } } })
    })
    await g.page.addInitScript(() => new MutationObserver((_, me) => {
      const meta = document.querySelector('meta[name="votes"]')
      if (meta) { meta.content = 'https://votes.test/'; me.disconnect() }
    }).observe(document, { childList: true, subtree: true }))
    await g.prepare(base)
    await g.page.getByText('ne part sans que tu touches').waitFor()
    await g.page.locator('[data-key="enquete-manoir"]').click()
    await g.press('5 étoiles sur 5')
    assert.equal(calls.length, 0)
    up = false
    await g.press('Envoyer ma note')
    await g.page.getByText('pas partie').waitFor()
    up = true
    await g.press('Envoyer ma note')
    await g.page.getByText('Note envoyée').waitFor()
    assert.equal(await g.page.getByRole('button', { name: /Envoyer/ }).count(), 0)
    // Une raison ajoutée se renvoie aussi, trois au plus.
    await g.press('3 étoiles sur 5')
    for (const x of ['Indices malins', 'Trop difficile', 'Bon rythme']) await g.press(x)
    assert.equal(await g.page.getByRole('button', { name: 'Trop facile' }).isDisabled(), true)
    await g.press('Bon rythme')
    await g.press('Envoyer ma nouvelle note')
    await g.page.getByText('Note envoyée').waitFor()
    const sent = calls.map(([, x]) => new URLSearchParams(x))
    assert.deepEqual(sent.map((x) => [x.get('k'), x.get('n')]), [['enquete:manoir', '5'], ['enquete:manoir', '5'], ['enquete:manoir', '3']])
    assert.deepEqual(sent.map((x) => x.get('r')), ['', '', 'difficile,indices'])
    assert.equal(new Set(sent.map((x) => x.get('t'))).size, 1)
    await g.press('Étagère')
    await g.press('Catalogue')
    // Les étoiles des autres arrivent toutes seules, une fois.
    await g.page.getByText('★ 1,0 sur 5, 1 vote', { exact: false }).waitFor()
    await g.page.getByText('Histoire prenante (7), Trop difficile (2)').waitFor()
    assert.deepEqual([calls.length, calls.at(-1), asked], [4, ['GET', null], 1])
    await g.press('Idées (3)')
    await g.page.getByRole('heading', { name: 'Le phare <b>' }).waitFor()
    await g.page.getByText('Proposée par Zoé').waitFor()
    await g.press('Affaires (')
    assert.deepEqual([calls.length, asked], [4, 1])
    // Le même vote ne repart pas quand on retire l'enquête. Un vote changé, oui.
    await g.press('Retirer : Le manoir')
    await g.press('Garder ma note et retirer')
    assert.equal(calls.length, 4)
    await g.press('Ajouter : Le manoir')
    await g.press('Retirer : Le manoir')
    await g.press('Trop difficile', true)
    await g.press('Envoyer ma note et retirer')
    await g.page.getByText('Note envoyée').first().waitFor({ state: 'attached' })
    assert.deepEqual([calls.length, new URLSearchParams(calls.at(-1)[1]).get('r')], [5, 'indices'])
    calls.pop()
    // Sans réseau, on garde les dernières connues. Une partie ne demande rien.
    up = false
    await g.page.reload()
    assert.equal(calls.length, 4)
    await g.press('Catalogue')
    await g.page.getByText('Le site ne répond pas').waitFor()
    // Ce Chromium perd parfois le stockage d'un fichier local au rechargement.
    if (base.startsWith('http')) await g.page.getByText('★ 2,0 sur 5, 2 votes', { exact: false }).waitFor()
  },

  async 'le menu du téléphone reçoit un message, ou une image'(browser) {
    const g = await open(browser, 'about:blank#', {})
    await g.page.addInitScript(() => {
      window.parti = []
      navigator.canShare = (x) => x.files?.[0]?.type === 'image/png'
      navigator.share = async (x) => { window.parti.push([x.text, x.files?.[0]?.name, x.files?.[0]?.size > 9000]); if (window.parti.length === 1) throw new DOMException('', 'AbortError') }
    })
    await g.page.goto(base)
    await g.press('prochaine')
    await g.press('Écrire mon idée')
    await g.page.getByRole('textbox', { name: 'Titre' }).fill('Le phare <b>')
    await g.press('Partager cette idée')
    await g.press('Autre application')
    await g.press('Envoyer l\'image')
    const all = await g.page.evaluate(() => window.parti)
    assert.match(all[0][0], /^Idée d'enquête pour Bastiac\nTitre : Le phare <b>/)
    assert.deepEqual([all[0].slice(1), all[1], g.errors], [[undefined, false], [undefined, 'bastiac.png', true], []])
    assert.equal(await g.page.getByText('est bloqué ici').count(), 0)
    // Le menu existe mais refuse : les autres chemins prennent sa place.
    await g.page.evaluate(() => { navigator.share = async () => { throw new DOMException('', 'NotAllowedError') } })
    await g.press('Envoyer l\'image')
    await g.page.getByText('est bloqué ici').waitFor()
    assert.deepEqual([await g.page.getByRole('button', { name: /Autre application|Envoyer l/ }).count(), await g.page.getByRole('link', { name: /WhatsApp|Courriel|Enregistrer/ }).count()], [0, 3])
  },

  async 'un code emporte tout sur un autre appareil, sans rien effacer'(browser) {
    const copied = async (g) => {
      await g.page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (x) => { window.copie = x } } }) })
      await g.press('Changer d')
      await g.press('Copier mon code')
      await g.page.getByText('Copié.').waitFor()
      return g.page.evaluate(() => window.copie)
    }
    const a = await open(browser, base)
    await a.press('4 étoiles sur 5')
    await a.press('Commencer')
    await a.drag(...SWIPES.droite)
    const game = await a.state()
    await a.press('Étagère')
    await a.press('Catalogue')
    await a.press('Retirer : Le bief')
    await a.press('Retirer sans noter')
    await a.press('Étagère')
    const code = await copied(a)

    const b = await open(browser, base, { shelf: true, fresh: true, empty: true })
    await b.press('Changer d')
    await b.page.getByLabel('Colle ici').fill(code.slice(0, -9))
    await b.press('Utiliser ce code')
    await b.page.getByText('abîmé').waitFor()
    await b.page.getByLabel('Colle ici').fill(`Mon code :\n${code.slice(0, 50)}\n${code.slice(50)}\nÀ bientôt`)
    await b.press('Utiliser ce code')
    await b.press('Continuer')
    assert.deepEqual(await b.state(), game)
    assert.deepEqual(await b.page.locator('.cover').evaluateAll((x) => x.map((y) => y.dataset.key)), ['enquete-manoir', 'enquete-levant'])
    await b.page.locator('[data-key="enquete-manoir"]').click()
    assert.equal(await b.page.locator('[aria-pressed="true"]').getAttribute('aria-label'), '4 étoiles sur 5')
    // L'étagère partagée s'ajoute à celle de quelqu'un d'autre, sans sa partie ni ses notes.
    const d = await open(browser, base, { shelf: true })
    await d.press('Catalogue')
    await d.press('Retirer : Le manoir')
    await d.press('Retirer sans noter')
    await d.press('Étagère')
    await a.press('Partager mon étagère')
    await a.press('Copier le texte')
    const shared = await a.page.waitForFunction((x) => window.copie !== x && window.copie, code).then((x) => x.jsonValue())
    // Sans menu de partage : WhatsApp reçoit le même message, et l'image s'enregistre.
    assert.equal(new URL(await a.page.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).searchParams.get('text'), shared)
    const [file] = await Promise.all([a.page.waitForEvent('download'), a.page.getByRole('link', { name: 'Enregistrer' }).click()])
    assert.equal(file.suggestedFilename(), 'bastiac.png')
    assert.match(shared, /Le manoir ★★★★, L'heure de trop/)
    assert.ok(shared.endsWith(`sans rien installer : ${base.startsWith('file:') ? 'https://kestrafell.com/' : base}`))
    await d.press('Changer d')
    await d.page.getByLabel('Colle ici').fill(shared)
    await d.press('Utiliser ce code')
    await d.press('Continuer')
    assert.equal(await d.page.locator('.cover').count(), 3)
    assert.deepEqual([await d.state(), await d.page.evaluate(() => localStorage.getItem('bastiac.etoiles'))], [null, null])
    assert.deepEqual([a, b, d].flatMap((x) => [...x.errors, ...x.outside]), [])
  },

  async 'lien de partie, bon puis abîmé'(browser, r) {
    const code = r.partyCode(r.c, r.allParties(r.c)[7])
    const g = await open(browser, `${base}#partie=${code}`)
    await g.press('Jouer la partie reçue')
    assert.equal((await g.state()).code, code)
    const h = await open(browser, `${base}#partie=${code.slice(0, -2)}`)
    await h.page.getByRole('heading', { name: 'Ce lien est abîmé' }).waitFor()
    await h.press('Fermer')
    const old = await open(browser, `${base}#partie=${r.partyCode({ ...r.c, version: 99 }, r.allParties(r.c)[7])}`)
    await old.page.getByRole('alert').getByText('autre édition').waitFor()
    await old.press('Commencer')
    assert.notEqual(await old.state(), null)
    assert.deepEqual([g.errors, h.errors], [[], []])
  },
})

const named = (suffix, list) => Object.fromEntries(Object.entries(list).map(([name, run]) => [`${name} (${suffix})`, run]))
/** Ces scénarios n'ont de sens que sur le site : le jeu en un seul fichier a déjà tout. */
const kept = (page) => page.evaluate(async () => (await (await caches.open('bastiac-enquetes')).keys()).map((x) => /\/([a-z]+)-[^/]*$/.exec(x.url)[1]).sort().join())
const until = async (page, wanted) => {
  for (let i = 0; i < 100 && await kept(page) !== wanted; i++) await page.waitForTimeout(100)
  assert.equal(await kept(page), wanted)
}
const online = {
  async 'hors connexion : l\'étagère se joue, le reste demande Internet, et rien n\'est perdu en retirant'(browser, r) {
    const g = await open(browser, web, { empty: true, shelf: true })
    const { page } = g
    await page.evaluate(() => navigator.serviceWorker.ready)
    assert.equal(await kept(page), '')
    await page.locator('[data-key="catalogue"]').click()
    await g.press('Ajouter : Le manoir')
    await page.getByText('Le manoir se joue maintenant sans connexion.').waitFor()
    assert.equal(await kept(page), 'couverture,manoir')

    // Un réseau lent : on voit ce qui se passe, et on peut renoncer.
    let free
    const wait = new Promise((resolve) => { free = resolve })
    await page.route(/ecluse-.*js$/, async (x) => { await wait; await x.continue() })
    await g.context.route(/ecluse-.*js$/, async (x) => { await wait; await x.continue() })
    await page.locator('[data-key="catalogue-ecluse"]').click()
    await page.getByText('« Le bief » se télécharge.').waitFor()
    await g.press('Annuler')
    free()
    await page.waitForTimeout(300)
    await page.getByRole('heading', { name: 'Catalogue' }).waitFor()

    await g.context.setOffline(true)
    await page.reload()
    await page.locator('[data-key="enquete-manoir"]').click()
    assert.ok(await page.locator('.head img').evaluate((x) => x.decode().then(() => x.naturalWidth > 0)))
    await g.press('Commencer')
    await g.drag(...SWIPES.droite)
    const before = await g.state()
    assert.equal(before.board.length, 1)
    await page.reload()
    await page.locator('[data-key="catalogue"]').click()
    await page.locator('[data-key="catalogue-ecluse"]').click()
    await page.getByRole('heading', { name: 'Pas de connexion' }).waitFor()
    await g.press('Fermer')

    await g.context.setOffline(false)
    await g.press('Retirer : Le manoir')
    await page.locator('dialog').getByRole('button', { name: /^Retirer sans/ }).click()
    await until(page, '')
    assert.deepEqual(await g.state(), before)
    await g.press('Ajouter : Le manoir')
    await until(page, 'couverture,manoir')

    // La même édition : la partie reprend où elle en était.
    await page.locator('[data-key="catalogue-manoir"]').click()
    await g.press('Reprendre ma partie')
    assert.deepEqual(await g.state(), before)

    // Une autre édition : le jeu le dit, et garde les solutions trouvées.
    await page.evaluate(([code]) => {
      const game = JSON.parse(localStorage.getItem('bastiac.partie.manoir'))
      localStorage.setItem('bastiac.partie.manoir', JSON.stringify({ ...game, code }))
      localStorage.setItem('bastiac.editions', '{"manoir":0}')
    }, [r.partyCode({ ...r.c, version: 0 }, r.parseCode(r.c, before.code))])
    await page.reload()
    await page.locator('[data-key="enquete-manoir"]').getByText('Nouvelle édition').waitFor()
    await page.locator('[data-key="enquete-manoir"]').click()
    await page.getByText('Cette enquête a changé depuis ta dernière partie').waitFor()
    assert.equal(await page.getByRole('button', { name: 'Reprendre ma partie' }).count(), 0)
    assert.deepEqual([g.errors.filter((x) => !/ERR_FAILED|ERR_INTERNET_DISCONNECTED|Failed to fetch dynamically/.test(x)), g.outside], [[], []])
  },
}

const alone = scenarios(file)
// Ce Chromium perd parfois le stockage d'un fichier local au rechargement, même sur une page vide sans aucun code.
const reload = alone['recharger en pleine partie']
alone['recharger en pleine partie'] = async (browser, r) => {
  for (let i = 0; i < 4; i++) try { return await reload(browser, r) } catch { /* On recommence. */ }
  return reload(browser, r)
}
main({ ...online, ...named('site', scenarios(web)), ...named('fichier seul', alone) })
